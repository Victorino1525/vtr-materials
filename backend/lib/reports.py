"""Private report links: tokens are random, only their sha256 is stored; every (re)issue sets a fresh 30-day expiry."""

import hashlib
import secrets
from datetime import datetime, timedelta, timezone

from fastapi import HTTPException

from lib.db import db
from lib.notify import notify_report
from lib.settings import site_url

LINK_DAYS = 30


def hash_token(token: str) -> str:
    return hashlib.sha256(token.encode()).hexdigest()


def new_link_fields() -> tuple[str, dict]:
    token = secrets.token_urlsafe(32)
    now = datetime.now(timezone.utc)
    return token, {"token_hash": hash_token(token), "expires_at": (now + timedelta(days=LINK_DAYS)).isoformat(),
                   "revoked": False, "last_sent_at": now.isoformat()}


def report_url(token: str) -> str:
    base = site_url()
    if not base:
        raise HTTPException(status_code=503, detail="SITE_URL is not configured, so a download link cannot be created.")
    return f"{base}/report/{token}"


async def reissue_report(quote: dict, report_id: str, message: str | None = None) -> str:
    """Replace the report's token (old link stops working), extend 30 days, email the customer. Returns email status."""
    rep = next((r for r in quote.get("reports", []) if r["id"] == report_id), None)
    if not rep:
        raise HTTPException(status_code=404, detail="Report not found")
    report_url("x")  # fail early if links can't be built
    token, fields = new_link_fields()
    status = await notify_report(quote, rep, report_url(token), message)
    await db.quotes.update_one({"id": quote["id"], "reports.id": report_id},
                               {"$set": {**{f"reports.$.{k}": v for k, v in fields.items()}, "reports.$.email_status": status},
                                "$inc": {"reports.$.send_count": 1}})
    return status
