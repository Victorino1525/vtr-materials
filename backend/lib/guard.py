"""Spam protection for public forms: per-IP sliding-window rate limit + honeypot."""

import time
from collections import defaultdict, deque

from fastapi import HTTPException, Request

_hits: dict[tuple[str, str], deque] = defaultdict(deque)


def client_ip(request: Request) -> str:
    fwd = request.headers.get("x-forwarded-for", "")
    if fwd:
        return fwd.split(",")[0].strip()
    return request.client.host if request.client else "unknown"


def rate_limit(request: Request, bucket: str, limit: int = 8, window: int = 600) -> None:
    key = (bucket, client_ip(request))
    now = time.monotonic()
    q = _hits[key]
    while q and now - q[0] > window:
        q.popleft()
    if len(q) >= limit:
        raise HTTPException(status_code=429, detail="Too many submissions from this connection. Please wait a few minutes and try again.")
    q.append(now)


def check_honeypot(value: str | None) -> None:
    if value and value.strip():
        raise HTTPException(status_code=400, detail="Submission rejected.")
