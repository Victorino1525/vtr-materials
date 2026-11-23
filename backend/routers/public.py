"""Public endpoints: site config + quote, demo and contact submissions (no account required)."""

import hashlib
import json
import re
import secrets
import uuid
from datetime import date, datetime, timezone

from urllib.parse import quote as urlquote

from fastapi import APIRouter, File, Form, HTTPException, Request, Response, UploadFile
from pydantic import ValidationError

from lib.dates import today_iso
from lib.db import db
from lib.files import delete_files, read_file, store_uploads
from lib.ics import build_ics
from lib.reports import hash_token, reissue_report
from lib.guard import check_honeypot, rate_limit
from lib.notify import notify_contact, notify_demo, notify_quote
from lib.settings import BRAND, BUSINESS_NAME, SERVICE_AREA, business_phone, email_configured, public_email, website
from models.submissions import (ContactCreate, ContactMessage, CustomerReport, DemoCreate, PublicReport, QuoteCreate,
                                ReportLinkIn, ReportLinkResult, SiteConfig, StatusLookup, StatusLookupIn,
                                SubmissionReceipt)

router = APIRouter()

_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789"


def now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


async def new_reference(prefix: str, collection) -> str:
    stamp = datetime.now(timezone.utc).strftime("%y%m%d")
    for _ in range(10):
        ref = f"VTR-{prefix}-{stamp}-{''.join(secrets.choice(_ALPHABET) for _ in range(5))}"
        if not await collection.find_one({"reference": ref}, {"_id": 1}):
            return ref
    raise HTTPException(status_code=500, detail="Could not allocate a reference number")


def _parse(model, raw: str):
    try:
        return model.model_validate(json.loads(raw))
    except json.JSONDecodeError:
        raise HTTPException(status_code=422, detail="Malformed form data")
    except ValidationError as e:
        raise HTTPException(status_code=422, detail=e.errors(include_url=False, include_context=False, include_input=False))


@router.get("/site/config", response_model=SiteConfig)
async def site_config():
    return SiteConfig(business_name=BUSINESS_NAME, brand=BRAND, email=public_email(), phone=business_phone(),
                      website=website(), service_area=SERVICE_AREA, email_configured=email_configured(),
                      today=today_iso())


@router.post("/quotes", response_model=SubmissionReceipt, status_code=201)
async def create_quote(request: Request, data: str = Form(...), files: list[UploadFile] = File(default=[])):
    rate_limit(request, "quote")
    body = _parse(QuoteCreate, data)
    check_honeypot(body.website)
    if body.preferred_date and body.preferred_date < today_iso():
        raise HTTPException(status_code=422, detail="Preferred inspection date cannot be in the past.")
    ref = await new_reference("Q", db.quotes)
    attachments = await store_uploads(files, "quote", ref)
    ts = now_iso()
    doc = {**body.model_dump(exclude={"website"}), "id": str(uuid.uuid4()), "reference": ref,
           "attachments": attachments, "status": "new", "notes": [],
           "notifications": {"business": "pending", "customer": "pending"}, "created_at": ts, "updated_at": ts}
    try:
        await db.quotes.insert_one(dict(doc))
    except Exception:
        await delete_files(attachments)
        raise
    result = await notify_quote(doc)
    await db.quotes.update_one({"id": doc["id"]}, {"$set": {"notifications": result}})
    return SubmissionReceipt(reference=ref, kind="quote", business_email_status=result["business"],
                             customer_email_status=result["customer"])


@router.post("/demos", response_model=SubmissionReceipt, status_code=201)
async def create_demo(request: Request, data: str = Form(...), files: list[UploadFile] = File(default=[])):
    rate_limit(request, "demo")
    body = _parse(DemoCreate, data)
    check_honeypot(body.website)
    try:
        date.fromisoformat(body.preferred_date)
    except ValueError:
        raise HTTPException(status_code=422, detail="Invalid preferred date.")
    if body.preferred_date < today_iso():
        raise HTTPException(status_code=422, detail="Preferred demonstration date cannot be in the past.")
    ref = await new_reference("D", db.demos)
    attachments = await store_uploads(files, "demo", ref)
    ts = now_iso()
    doc = {**body.model_dump(exclude={"website"}), "id": str(uuid.uuid4()), "reference": ref,
           "attachments": attachments, "status": "pending", "notes": [],
           "notifications": {"business": "pending", "customer": "pending"}, "created_at": ts, "updated_at": ts}
    try:
        await db.demos.insert_one(dict(doc))
    except Exception:
        await delete_files(attachments)
        raise
    result = await notify_demo(doc)
    await db.demos.update_one({"id": doc["id"]}, {"$set": {"notifications": result}})
    return SubmissionReceipt(reference=ref, kind="demo", business_email_status=result["business"],
                             customer_email_status=result["customer"])


@router.post("/contact", response_model=SubmissionReceipt, status_code=201)
async def create_contact(request: Request, body: ContactCreate):
    rate_limit(request, "contact")
    check_honeypot(body.website)
    ref = await new_reference("M", db.messages)
    ts = now_iso()
    doc = {**body.model_dump(exclude={"website"}), "id": str(uuid.uuid4()), "reference": ref, "status": "new",
           "notifications": {"business": "pending", "customer": "not_applicable"}, "created_at": ts, "updated_at": ts}
    await db.messages.insert_one(dict(doc))
    result = await notify_contact(ContactMessage(**doc).model_dump())
    await db.messages.update_one({"id": doc["id"]}, {"$set": {"notifications": result}})
    return SubmissionReceipt(reference=ref, kind="contact", business_email_status=result["business"],
                             customer_email_status=result["customer"])


# ---------- Private report links (customer) ----------
async def _find_report(token: str) -> tuple[dict, dict]:
    if not token or len(token) < 20 or len(token) > 100:
        raise HTTPException(status_code=404, detail="This link is invalid.")
    h = hash_token(token)
    q = await db.quotes.find_one({"reports.token_hash": h}, {"_id": 0})
    if not q:
        raise HTTPException(status_code=404, detail="This link is invalid.")
    rep = next(r for r in q["reports"] if r.get("token_hash") == h)
    if rep.get("revoked"):
        raise HTTPException(status_code=410, detail="This link has been disabled. Please contact VTR for a new link.")
    if rep["expires_at"] < now_iso():
        raise HTTPException(status_code=410, detail="This link has expired. Please contact VTR for a new link.")
    return q, rep


@router.get("/reports/{token}", response_model=PublicReport)
async def report_info(token: str, request: Request):
    rate_limit(request, "report", limit=60, window=600)
    q, rep = await _find_report(token)
    return PublicReport(filename=rep["filename"], size=rep["size"], expires_at=rep["expires_at"],
                        reference=q["reference"], company=q["company"])


@router.get("/reports/{token}/download")
async def report_download(token: str, request: Request):
    rate_limit(request, "report-dl", limit=30, window=600)
    q, rep = await _find_report(token)
    data, name, ctype = await read_file(rep["file_id"])
    await db.quotes.update_one({"id": q["id"], "reports.id": rep["id"]}, {"$inc": {"reports.$.download_count": 1}})
    return Response(content=data, media_type=ctype, headers={
        "Content-Disposition": f"attachment; filename*=UTF-8''{urlquote(name)}",
        "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store", "X-Robots-Tag": "noindex"})


# ---------- Calendar invite for approved demos ----------
@router.get("/calendar/{token}.ics")
async def demo_calendar(token: str, request: Request):
    rate_limit(request, "ics", limit=60, window=600)
    d = await db.demos.find_one({"ics_token": token, "status": "approved"}, {"_id": 0}) if len(token) >= 20 else None
    if not d:
        raise HTTPException(status_code=404, detail="Calendar invite not found")
    return Response(content=build_ics(d), media_type="text/calendar; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{d["reference"]}.ics"', "Cache-Control": "no-store"})


# ---------- Customer status lookup (reference + email, no account) ----------
_NOT_FOUND = "We couldn't find a request matching that reference number and email address."


async def _lookup(body: StatusLookupIn) -> tuple[str, dict]:
    ref = body.reference.strip().upper()
    email_rx = {"$regex": f"^{re.escape(str(body.email).strip())}$", "$options": "i"}
    kind = "demo" if ref.startswith("VTR-D-") else "quote" if ref.startswith("VTR-Q-") else None
    doc = None
    if kind:
        doc = await (db.demos if kind == "demo" else db.quotes).find_one({"reference": ref, "email": email_rx}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail=_NOT_FOUND)
    return kind, doc


@router.post("/status/lookup", response_model=StatusLookup)
async def status_lookup(body: StatusLookupIn, request: Request):
    rate_limit(request, "status", limit=15, window=600)
    kind, d = await _lookup(body)
    now = now_iso()
    reports = [CustomerReport(id=r["id"], filename=r["filename"], sent_at=r.get("last_sent_at") or r["created_at"],
                              link_active=(not r.get("revoked")) and r["expires_at"] > now) for r in d.get("reports", [])]
    return StatusLookup(kind=kind, reference=d["reference"], company=d["company"], status=d["status"],
                        submitted_at=d["created_at"], updated_at=d["updated_at"], services=d["services"],
                        preferred_date=d.get("preferred_date"), preferred_time=d.get("preferred_time"),
                        confirmed_date=d.get("confirmed_date"), confirmed_time=d.get("confirmed_time"),
                        proposed_date=d.get("proposed_date"), proposed_time=d.get("proposed_time"),
                        mode=d.get("mode"), reports=reports)


@router.post("/status/report-link", response_model=ReportLinkResult)
async def status_report_link(body: ReportLinkIn, request: Request):
    """Customer asks for a fresh report link; it is only ever emailed to the address on file."""
    rate_limit(request, "status-report", limit=3, window=3600)
    kind, d = await _lookup(body)
    if kind != "quote":
        raise HTTPException(status_code=404, detail="Report not found")
    rep = next((r for r in d.get("reports", []) if r["id"] == body.report_id), None)
    if not rep:
        raise HTTPException(status_code=404, detail="Report not found")
    if rep.get("revoked"):
        raise HTTPException(status_code=409, detail="This report link was disabled by VTR. Please contact us for access.")
    return ReportLinkResult(email_status=await reissue_report(d, rep["id"]))
