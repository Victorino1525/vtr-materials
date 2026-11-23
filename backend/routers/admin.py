"""Admin-only endpoints. Every route depends on require_admin (Clerk session + admin role from db)."""

import csv
import io
import re
import secrets
import uuid
from datetime import date, datetime, timedelta, timezone
from typing import Optional
from urllib.parse import quote as urlquote

from fastapi import APIRouter, Depends, File, Form, HTTPException, Query, Response, UploadFile

from lib.catalog import DEMO_MODES, DEMO_TIMES, URGENCY, service_labels
from lib.dates import today_iso
from lib.db import db
from lib.files import delete_files, read_file, store_report
from lib.ics import build_ics
from lib.notify import notify_demo_confirmed_business, notify_demo_status, notify_report
from lib.roles import IN_ENV, RANK, ROLES, current_member, effective_role, require_admin
from lib.settings import email_configured, site_url
from models.submissions import (ContactMessage, Demo, DemoAction, Me, MessageUpdate, NoteCreate, Overview,
                                Quote, QuoteUpdate, RoleIn, TeamList, TeamUser)
from lib.reports import new_link_fields, reissue_report, report_url
from routers.public import now_iso

router = APIRouter(prefix="/admin")
users_router = APIRouter()

P = {"_id": 0}


def _search(q: Optional[str], fields: list[str]) -> dict:
    if not q or not q.strip():
        return {}
    rx = {"$regex": re.escape(q.strip()), "$options": "i"}
    return {"$or": [{f: rx} for f in fields]}


def _date_range(date_from: Optional[str], date_to: Optional[str]) -> dict:
    rng = {}
    try:
        if date_from:
            rng["$gte"] = date.fromisoformat(date_from).isoformat()
        if date_to:
            rng["$lt"] = (date.fromisoformat(date_to) + timedelta(days=1)).isoformat()
    except ValueError:
        raise HTTPException(status_code=422, detail="Dates must be YYYY-MM-DD")
    return {"created_at": rng} if rng else {}


@users_router.get("/me", response_model=Me)
async def me(member: dict = Depends(current_member)):
    return Me(user_id=member["user_id"], email=member.get("email"), role=member["role"])


@router.get("/overview", response_model=Overview)
async def overview(_: dict = Depends(require_admin)):
    recent_q = await db.quotes.find({}, P).sort("created_at", -1).limit(5).to_list(5)
    recent_m = await db.messages.find({}, P).sort("created_at", -1).limit(5).to_list(5)
    return Overview(
        total_quotes=await db.quotes.count_documents({}),
        new_quotes=await db.quotes.count_documents({"status": "new"}),
        pending_demos=await db.demos.count_documents({"status": {"$in": ["pending", "proposed"]}}),
        total_demos=await db.demos.count_documents({}),
        new_messages=await db.messages.count_documents({"status": "new"}),
        total_messages=await db.messages.count_documents({}),
        email_configured=email_configured(),
        recent_quotes=[Quote(**d) for d in recent_q],
        recent_messages=[ContactMessage(**d) for d in recent_m],
    )


# ---------- Quotes ----------
@router.get("/quotes", response_model=list[Quote])
async def list_quotes(_: dict = Depends(require_admin), service: Optional[str] = None, status: Optional[str] = None,
                      date_from: Optional[str] = None, date_to: Optional[str] = None, q: Optional[str] = None,
                      limit: int = Query(200, ge=1, le=1000)):
    docs = await db.quotes.find(_quote_filter(service, status, date_from, date_to, q), P).sort("created_at", -1).limit(limit).to_list(limit)
    return [Quote(**d) for d in docs]


def _quote_filter(service, status, date_from, date_to, q) -> dict:
    filt: dict = {**_date_range(date_from, date_to), **_search(q, ["full_name", "company", "email", "reference"])}
    if service:
        filt["services"] = service
    if status:
        filt["status"] = status
    return filt


def _demo_filter(service, status, date_from, date_to, q) -> dict:
    filt: dict = {**_date_range(date_from, date_to), **_search(q, ["full_name", "company", "email", "reference"])}
    if status:
        filt["status"] = status
    if service:
        filt["services"] = service
    return filt


def _cell(v) -> str:
    s = "" if v is None else str(v)
    return "'" + s if s[:1] in ("=", "+", "-", "@", "\t", "\r") else s  # block spreadsheet formula injection


def _csv_response(rows: list[list], header: list[str], name: str) -> Response:
    buf = io.StringIO()
    w = csv.writer(buf)
    w.writerow(header)
    for r in rows:
        w.writerow([_cell(v) for v in r])
    return Response(content="\ufeff" + buf.getvalue(), media_type="text/csv; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{name}"', "Cache-Control": "no-store"})


@router.get("/quotes/export.csv")
async def export_quotes(_: dict = Depends(require_admin), service: Optional[str] = None, status: Optional[str] = None,
                        date_from: Optional[str] = None, date_to: Optional[str] = None, q: Optional[str] = None):
    docs = await db.quotes.find(_quote_filter(service, status, date_from, date_to, q), P).sort("created_at", -1).to_list(10000)
    header = ["Reference", "Submitted (UTC)", "Status", "Full name", "Company", "Email", "Phone", "Services", "Project location",
              "Preferred date", "Est. components/welds", "Urgency", "Specifications", "Description", "Attachments", "Reports sent", "Private notes"]
    rows = [[d["reference"], d["created_at"][:16].replace("T", " "), d["status"], d["full_name"], d["company"], d["email"], d["phone"],
             "; ".join(service_labels(d["services"])), d["project_location"], d.get("preferred_date"), d.get("estimated_quantity"),
             URGENCY.get(d.get("urgency") or "", ""), d.get("specifications"), d["project_description"],
             len(d.get("attachments", [])), len(d.get("reports", [])), " | ".join(n["text"] for n in d.get("notes", []))] for d in docs]
    return _csv_response(rows, header, f"vtr-quote-requests-{today_iso()}.csv")


@router.get("/demos/export.csv")
async def export_demos(_: dict = Depends(require_admin), service: Optional[str] = None, status: Optional[str] = None,
                       date_from: Optional[str] = None, date_to: Optional[str] = None, q: Optional[str] = None):
    docs = await db.demos.find(_demo_filter(service, status, date_from, date_to, q), P).sort("created_at", -1).to_list(10000)
    header = ["Reference", "Submitted (UTC)", "Status", "Full name", "Company", "Email", "Phone", "Services", "Requested date",
              "Requested time", "Format", "Location", "Confirmed date", "Confirmed time", "Proposed date", "Proposed time", "Comments", "Private notes"]
    rows = [[d["reference"], d["created_at"][:16].replace("T", " "), d["status"], d["full_name"], d["company"], d["email"], d["phone"],
             "; ".join(service_labels(d["services"])), d["preferred_date"], DEMO_TIMES.get(d["preferred_time"], d["preferred_time"]),
             DEMO_MODES.get(d["mode"], d["mode"]), d["location"], d.get("confirmed_date"), DEMO_TIMES.get(d.get("confirmed_time") or "", ""),
             d.get("proposed_date"), DEMO_TIMES.get(d.get("proposed_time") or "", ""), d.get("comments"),
             " | ".join(n["text"] for n in d.get("notes", []))] for d in docs]
    return _csv_response(rows, header, f"vtr-demo-requests-{today_iso()}.csv")


# ---------- Finished reports ----------
@router.post("/quotes/{rid}/reports", response_model=Quote)
async def upload_report(rid: str, file: UploadFile = File(...), message: Optional[str] = Form(default=None),
                        _: dict = Depends(require_admin)):
    doc = await _get(db.quotes, rid)
    report_url("x")  # 503 early if links can't be built
    msg = (message or "").strip()[:1000] or None
    stored = await store_report(file, doc["reference"])
    token, link = new_link_fields()
    rep = {"id": str(uuid.uuid4()), **stored, **link, "created_at": now_iso(), "email_status": "pending",
           "download_count": 0, "send_count": 1}
    rep["email_status"] = await notify_report(doc, rep, report_url(token), msg)
    await db.quotes.update_one({"id": rid}, {"$push": {"reports": rep}, "$set": {"updated_at": now_iso()}})
    return Quote(**await _get(db.quotes, rid))


@router.post("/quotes/{rid}/reports/{report_id}/resend", response_model=Quote)
async def resend_report(rid: str, report_id: str, _: dict = Depends(require_admin)):
    doc = await _get(db.quotes, rid)
    await reissue_report(doc, report_id)
    await db.quotes.update_one({"id": rid}, {"$set": {"updated_at": now_iso()}})
    return Quote(**await _get(db.quotes, rid))


@router.post("/quotes/{rid}/reports/{report_id}/revoke", response_model=Quote)
async def revoke_report(rid: str, report_id: str, _: dict = Depends(require_admin)):
    res = await db.quotes.update_one({"id": rid, "reports.id": report_id}, {"$set": {"reports.$.revoked": True, "updated_at": now_iso()}})
    if res.matched_count == 0:
        raise HTTPException(status_code=404, detail="Not found")
    return Quote(**await _get(db.quotes, rid))


async def _get(collection, rid: str) -> dict:
    doc = await collection.find_one({"id": rid}, P)
    if not doc:
        raise HTTPException(status_code=404, detail="Not found")
    return doc


@router.get("/quotes/{rid}", response_model=Quote)
async def get_quote(rid: str, _: dict = Depends(require_admin)):
    return Quote(**await _get(db.quotes, rid))


@router.patch("/quotes/{rid}", response_model=Quote)
async def update_quote(rid: str, body: QuoteUpdate, _: dict = Depends(require_admin)):
    await _get(db.quotes, rid)
    await db.quotes.update_one({"id": rid}, {"$set": {"status": body.status, "updated_at": now_iso()}})
    return Quote(**await _get(db.quotes, rid))


async def _add_note(collection, rid: str, body: NoteCreate, member: dict) -> dict:
    await _get(collection, rid)
    note = {"id": str(uuid.uuid4()), "text": body.text.strip(), "created_at": now_iso(), "author": member.get("email")}
    await collection.update_one({"id": rid}, {"$push": {"notes": note}, "$set": {"updated_at": now_iso()}})
    return await _get(collection, rid)


@router.post("/quotes/{rid}/notes", response_model=Quote)
async def add_quote_note(rid: str, body: NoteCreate, member: dict = Depends(require_admin)):
    return Quote(**await _add_note(db.quotes, rid, body, member))


@router.delete("/quotes/{rid}", status_code=204)
async def delete_quote(rid: str, _: dict = Depends(require_admin)):
    doc = await _get(db.quotes, rid)
    await delete_files(doc.get("attachments", []))
    await db.quotes.delete_one({"id": rid})
    return Response(status_code=204)


# ---------- Demos ----------
@router.get("/demos", response_model=list[Demo])
async def list_demos(_: dict = Depends(require_admin), status: Optional[str] = None, service: Optional[str] = None,
                     q: Optional[str] = None, date_from: Optional[str] = None, date_to: Optional[str] = None,
                     limit: int = Query(200, ge=1, le=1000)):
    docs = await db.demos.find(_demo_filter(service, status, date_from, date_to, q), P).sort("created_at", -1).limit(limit).to_list(limit)
    return [Demo(**d) for d in docs]


@router.get("/demos/{rid}/invite.ics")
async def demo_invite(rid: str, _: dict = Depends(require_admin)):
    d = await _get(db.demos, rid)
    if d["status"] != "approved":
        raise HTTPException(status_code=409, detail="Only approved demos have a calendar invite")
    return Response(content=build_ics(d), media_type="text/calendar; charset=utf-8",
                    headers={"Content-Disposition": f'attachment; filename="{d["reference"]}.ics"'})


@router.post("/demos/{rid}/action", response_model=Demo)
async def demo_action(rid: str, body: DemoAction, _: dict = Depends(require_admin)):
    doc = await _get(db.demos, rid)
    upd: dict = {"admin_message": (body.message or "").strip() or None, "updated_at": now_iso()}
    if body.action == "approve":
        upd.update(ics_token=doc.get("ics_token") or secrets.token_urlsafe(24))
        upd.update(status="approved", confirmed_date=doc.get("proposed_date") if doc["status"] == "proposed" and doc.get("proposed_date") else doc["preferred_date"],
                   confirmed_time=doc.get("proposed_time") if doc["status"] == "proposed" and doc.get("proposed_time") else doc["preferred_time"])
    elif body.action == "decline":
        upd.update(status="declined")
    else:
        if not body.proposed_date or not body.proposed_time:
            raise HTTPException(status_code=422, detail="Proposed date and time are required")
        upd.update(status="proposed", proposed_date=body.proposed_date, proposed_time=body.proposed_time)
    await db.demos.update_one({"id": rid}, {"$set": upd})
    doc = await _get(db.demos, rid)
    cal = f"{site_url()}/api/calendar/{doc['ics_token']}.ics" if (doc["status"] == "approved" and site_url() and doc.get("ics_token")) else None
    email_status = await notify_demo_status(doc, cal)
    if doc["status"] == "approved":
        await notify_demo_confirmed_business(doc, cal)
    await db.demos.update_one({"id": rid}, {"$set": {"last_update_email": email_status}})
    return Demo(**{**doc, "last_update_email": email_status})


@router.post("/demos/{rid}/notes", response_model=Demo)
async def add_demo_note(rid: str, body: NoteCreate, member: dict = Depends(require_admin)):
    return Demo(**await _add_note(db.demos, rid, body, member))


@router.delete("/demos/{rid}", status_code=204)
async def delete_demo(rid: str, _: dict = Depends(require_admin)):
    doc = await _get(db.demos, rid)
    await delete_files(doc.get("attachments", []))
    await db.demos.delete_one({"id": rid})
    return Response(status_code=204)


# ---------- Messages ----------
@router.get("/messages", response_model=list[ContactMessage])
async def list_messages(_: dict = Depends(require_admin), status: Optional[str] = None, q: Optional[str] = None,
                        limit: int = Query(200, ge=1, le=1000)):
    filt: dict = _search(q, ["name", "company", "email", "subject", "reference"])
    if status:
        filt["status"] = status
    docs = await db.messages.find(filt, P).sort("created_at", -1).limit(limit).to_list(limit)
    return [ContactMessage(**d) for d in docs]


@router.patch("/messages/{rid}", response_model=ContactMessage)
async def update_message(rid: str, body: MessageUpdate, _: dict = Depends(require_admin)):
    await _get(db.messages, rid)
    await db.messages.update_one({"id": rid}, {"$set": {"status": body.status, "updated_at": now_iso()}})
    return ContactMessage(**await _get(db.messages, rid))


@router.delete("/messages/{rid}", status_code=204)
async def delete_message(rid: str, _: dict = Depends(require_admin)):
    await _get(db.messages, rid)
    await db.messages.delete_one({"id": rid})
    return Response(status_code=204)


# ---------- Files ----------
@router.get("/files/{file_id}")
async def download_file(file_id: str, _: dict = Depends(require_admin)):
    data, name, ctype = await read_file(file_id)
    return Response(content=data, media_type=ctype, headers={
        "Content-Disposition": f"attachment; filename*=UTF-8''{urlquote(name)}",
        "X-Content-Type-Options": "nosniff", "Cache-Control": "private, no-store"})


# ---------- Team (roles) ----------
@users_router.get("/users", response_model=TeamList)
async def list_users(admin: dict = Depends(require_admin)):
    people = await db.users.find(IN_ENV, P).to_list(1000)
    return TeamList(roles=[r for r in ROLES if RANK[r] <= RANK[admin["role"]]],
                    users=[TeamUser(user_id=p["user_id"], email=p.get("email"), role=effective_role(p.get("role"))) for p in people])


@users_router.patch("/users/{user_id}/role", response_model=TeamUser)
async def set_role(user_id: str, body: RoleIn, admin: dict = Depends(require_admin)):
    if body.role not in ROLES or RANK[body.role] > RANK[admin["role"]]:
        raise HTTPException(status_code=403, detail="Not allowed")
    target = await db.users.find_one({"user_id": user_id, **IN_ENV}, P)
    if target is None:
        raise HTTPException(status_code=404, detail="Not found")
    if (effective_role(target.get("role")) == "admin" and body.role != "admin"
            and await db.users.count_documents({"role": "admin", **IN_ENV}) <= 1):
        raise HTTPException(status_code=409, detail="Keep at least one admin")
    await db.users.update_one({"user_id": user_id}, {"$set": {"role": body.role}})
    return TeamUser(user_id=user_id, email=target.get("email"), role=body.role)
