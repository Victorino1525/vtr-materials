"""Admin-only endpoints. Every route depends on require_admin (Clerk session + admin role from db)."""

import re
import uuid
from datetime import date, timedelta
from typing import Optional
from urllib.parse import quote as urlquote

from fastapi import APIRouter, Depends, HTTPException, Query, Response

from lib.db import db
from lib.files import delete_files, read_file
from lib.notify import notify_demo_status
from lib.roles import IN_ENV, RANK, ROLES, current_member, effective_role, require_admin
from lib.settings import email_configured
from models.submissions import (ContactMessage, Demo, DemoAction, Me, MessageUpdate, NoteCreate, Overview,
                                Quote, QuoteUpdate, RoleIn, TeamList, TeamUser)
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
    filt: dict = {**_date_range(date_from, date_to), **_search(q, ["full_name", "company", "email", "reference"])}
    if service:
        filt["services"] = service
    if status:
        filt["status"] = status
    docs = await db.quotes.find(filt, P).sort("created_at", -1).limit(limit).to_list(limit)
    return [Quote(**d) for d in docs]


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
                     q: Optional[str] = None, limit: int = Query(200, ge=1, le=1000)):
    filt: dict = _search(q, ["full_name", "company", "email", "reference"])
    if status:
        filt["status"] = status
    if service:
        filt["services"] = service
    docs = await db.demos.find(filt, P).sort("created_at", -1).limit(limit).to_list(limit)
    return [Demo(**d) for d in docs]


@router.post("/demos/{rid}/action", response_model=Demo)
async def demo_action(rid: str, body: DemoAction, _: dict = Depends(require_admin)):
    doc = await _get(db.demos, rid)
    upd: dict = {"admin_message": (body.message or "").strip() or None, "updated_at": now_iso()}
    if body.action == "approve":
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
    email_status = await notify_demo_status(doc)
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
