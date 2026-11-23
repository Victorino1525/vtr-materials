"""Business + integration settings, all read from backend/.env so content changes need no code edits."""

import os

BUSINESS_NAME = "Victor Technical Resources LLC"
BRAND = "VTR NDT"
SERVICE_AREA = "Southeast Texas — Beaumont, Port Arthur, Orange and surrounding industrial areas"


def business_email() -> str:
    return os.environ.get("BUSINESS_EMAIL", "").strip() or "Victor@VTRNDT.com"


def public_email() -> str:
    # The address shown on the website (independent of where alerts are routed).
    return os.environ.get("PUBLIC_EMAIL", "").strip() or "Victor@VTRNDT.com"


def business_phone() -> str | None:
    return os.environ.get("BUSINESS_PHONE", "").strip() or None


def website() -> str:
    return os.environ.get("PUBLIC_WEBSITE", "").strip() or "www.VTRNDT.com"


def site_url() -> str | None:
    url = os.environ.get("SITE_URL", "").strip().rstrip("/")
    return url if url.startswith("https://") else None


def email_configured() -> bool:
    return bool(os.environ.get("EMERGENT_EMAIL_KEY", "").strip() and os.environ.get("EMAIL_FROM_NAME", "").strip())
