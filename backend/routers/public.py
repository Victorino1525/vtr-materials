"""Public endpoints: site config + quote, demo and contact submissions (no account required)."""

import json
import secrets
import uuid
from datetime import date, datetime, timezone

from fastapi import APIRouter, File, Form, HTTPException, Request, UploadFile
from pydantic import ValidationError

from lib.dates import today_iso
from lib.db import db
from lib.files import delete_files, store_uploads
from lib.guard import check_honeypot, rate_limit
from lib.notify import notify_contact, notify_demo, notify_quote
from lib.settings import BRAND, BUSINESS_NAME, SERVICE_AREA, business_phone, email_configured, public_email, website
from models.submissions import (ContactCreate, ContactMessage, DemoCreate, QuoteCreate, SiteConfig,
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
