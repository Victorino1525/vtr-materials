"""Platform cron webhooks (see .emergent/crons.yml). Bearer WEBHOOK_CRON_SECRET, idempotent by run id."""

import asyncio
import hmac
import logging
import os
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, HTTPException, Request
from pymongo.errors import DuplicateKeyError

from lib.db import db
from lib.notify import notify_stale_quotes

router = APIRouter(prefix="/cron")
logger = logging.getLogger(__name__)
_tasks: set[asyncio.Task] = set()
STALE_DAYS = 2


def _authorized(request: Request) -> bool:
    secret = os.environ.get("WEBHOOK_CRON_SECRET", "")
    auth = request.headers.get("authorization", "")
    if not secret or not auth.lower().startswith("bearer "):
        return False
    return hmac.compare_digest(auth[7:].strip().encode(), secret.encode())


async def run_stale_summary() -> dict:
    cutoff = (datetime.now(timezone.utc) - timedelta(days=STALE_DAYS)).isoformat()
    stale = await db.quotes.find({"status": "new", "created_at": {"$lt": cutoff}}, {"_id": 0}).sort("created_at", 1).to_list(500)
    if not stale:
        return {"stale": 0, "email": "skipped"}
    status = await notify_stale_quotes(stale)
    return {"stale": len(stale), "email": status}


async def _job(run_id: str):
    try:
        result = await run_stale_summary()
        await db.cron_runs.update_one({"run_id": run_id}, {"$set": {"result": result, "finished_at": datetime.now(timezone.utc).isoformat()}})
    except Exception:
        logger.exception("stale quote summary failed")
        await db.cron_runs.update_one({"run_id": run_id}, {"$set": {"result": {"error": True}}})


@router.post("/stale-quotes", status_code=202)
async def stale_quotes(request: Request):
    # Cron endpoints must ack 2xx immediately; enqueue/background the actual work.
    if not _authorized(request):
        raise HTTPException(status_code=401, detail="Unauthorized")
    try:
        envelope = await request.json()
    except Exception:
        envelope = None
    if envelope is not None and not isinstance(envelope, dict):
        raise HTTPException(status_code=400, detail="Invalid body")
    run_id = request.headers.get("x-webhook-id") or (envelope or {}).get("run_id")
    if not run_id:
        raise HTTPException(status_code=400, detail="Missing run id")
    try:
        await db.cron_runs.insert_one({"run_id": str(run_id), "job": "stale-quotes", "started_at": datetime.now(timezone.utc).isoformat()})
    except DuplicateKeyError:
        return {"accepted": True, "duplicate": True}
    task = asyncio.create_task(_job(str(run_id)))
    _tasks.add(task)
    task.add_done_callback(_tasks.discard)
    return {"accepted": True}
