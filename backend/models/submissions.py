"""Pydantic models for quotes, demos, contact messages. Mirrored by frontend/src/lib/types.ts."""

import re
from typing import Literal, Optional

from pydantic import BaseModel, EmailStr, Field, field_validator

from lib.catalog import DEMO_TIMES, SERVICES

DATE_RE = re.compile(r"^\d{4}-\d{2}-\d{2}$")

QuoteStatus = Literal["new", "reviewing", "quoted", "approved", "closed"]
DemoStatus = Literal["pending", "approved", "declined", "proposed"]
MessageStatus = Literal["new", "read", "resolved"]


def _clean(v):
    if isinstance(v, str):
        v = v.strip()
        return v or None
    return v


def _check_services(v: list[str]) -> list[str]:
    v = list(dict.fromkeys(v))
    bad = [s for s in v if s not in SERVICES]
    if bad:
        raise ValueError(f"Unknown service: {', '.join(bad)}")
    if not v:
        raise ValueError("Select at least one service")
    return v


def _check_date(v: Optional[str]) -> Optional[str]:
    if v is None:
        return v
    if not DATE_RE.match(v):
        raise ValueError("Date must be YYYY-MM-DD")
    return v


class Attachment(BaseModel):
    id: str
    filename: str
    size: int
    content_type: str


class Notifications(BaseModel):
    business: str = "pending"
    customer: str = "pending"


class Note(BaseModel):
    id: str
    text: str
    created_at: str
    author: Optional[str] = None


# ---------- Quotes ----------
class QuoteCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    company: str = Field(min_length=1, max_length=160)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=40)
    services: list[str] = Field(min_length=1, max_length=7)
    project_location: str = Field(min_length=2, max_length=200)
    project_description: str = Field(min_length=10, max_length=5000)
    preferred_date: Optional[str] = None
    estimated_quantity: Optional[str] = Field(default=None, max_length=120)
    specifications: Optional[str] = Field(default=None, max_length=3000)
    urgency: Optional[Literal["standard", "soon", "urgent"]] = None
    website: Optional[str] = None  # honeypot

    v_strip = field_validator("full_name", "company", "phone", "project_location", "project_description",
                             "preferred_date", "estimated_quantity", "specifications", mode="before")(_clean)
    v_svc = field_validator("services")(_check_services)
    v_date = field_validator("preferred_date")(_check_date)


class Quote(BaseModel):
    id: str
    reference: str
    full_name: str
    company: str
    email: str
    phone: str
    services: list[str]
    project_location: str
    project_description: str
    preferred_date: Optional[str] = None
    estimated_quantity: Optional[str] = None
    specifications: Optional[str] = None
    urgency: Optional[str] = None
    attachments: list[Attachment] = []
    reports: list["Report"] = []
    status: QuoteStatus = "new"
    notes: list[Note] = []
    notifications: Notifications = Notifications()
    created_at: str
    updated_at: str


class Report(BaseModel):
    """Finished inspection report shared with the customer via a private, expiring link (token stored hashed)."""
    id: str
    filename: str
    size: int
    created_at: str
    expires_at: str
    revoked: bool = False
    email_status: str = "pending"
    download_count: int = 0
    send_count: int = 1
    last_sent_at: Optional[str] = None


class StatusLookupIn(BaseModel):
    reference: str = Field(min_length=8, max_length=40)
    email: EmailStr


class ReportLinkIn(StatusLookupIn):
    report_id: str = Field(min_length=1, max_length=60)


class CustomerReport(BaseModel):
    id: str
    filename: str
    sent_at: str
    link_active: bool


class StatusLookup(BaseModel):
    kind: Literal["quote", "demo"]
    reference: str
    company: str
    status: str
    submitted_at: str
    updated_at: str
    services: list[str]
    preferred_date: Optional[str] = None
    preferred_time: Optional[str] = None
    confirmed_date: Optional[str] = None
    confirmed_time: Optional[str] = None
    proposed_date: Optional[str] = None
    proposed_time: Optional[str] = None
    mode: Optional[str] = None
    reports: list[CustomerReport] = []


class ReportLinkResult(BaseModel):
    email_status: str


class PublicReport(BaseModel):
    filename: str
    size: int
    expires_at: str
    reference: str
    company: str


Quote.model_rebuild()


class QuoteUpdate(BaseModel):
    status: QuoteStatus


class NoteCreate(BaseModel):
    text: str = Field(min_length=1, max_length=3000)


# ---------- Demos ----------
class DemoCreate(BaseModel):
    full_name: str = Field(min_length=2, max_length=120)
    company: str = Field(min_length=1, max_length=160)
    email: EmailStr
    phone: str = Field(min_length=7, max_length=40)
    services: list[str] = Field(min_length=1, max_length=7)
    preferred_date: str
    preferred_time: str
    location: str = Field(min_length=2, max_length=200)
    mode: Literal["onsite", "virtual"]
    comments: Optional[str] = Field(default=None, max_length=3000)
    website: Optional[str] = None  # honeypot

    v_strip = field_validator("full_name", "company", "phone", "location", "comments", mode="before")(_clean)
    v_svc = field_validator("services")(_check_services)
    v_date = field_validator("preferred_date")(_check_date)

    @field_validator("preferred_time")
    @classmethod
    def _time(cls, v: str) -> str:
        if v not in DEMO_TIMES:
            raise ValueError("Choose a preferred time window")
        return v


class Demo(BaseModel):
    id: str
    reference: str
    full_name: str
    company: str
    email: str
    phone: str
    services: list[str]
    preferred_date: str
    preferred_time: str
    location: str
    mode: str
    comments: Optional[str] = None
    attachments: list[Attachment] = []
    status: DemoStatus = "pending"
    confirmed_date: Optional[str] = None
    confirmed_time: Optional[str] = None
    proposed_date: Optional[str] = None
    proposed_time: Optional[str] = None
    admin_message: Optional[str] = None
    last_update_email: Optional[str] = None
    notes: list[Note] = []
    notifications: Notifications = Notifications()
    created_at: str
    updated_at: str


class DemoAction(BaseModel):
    action: Literal["approve", "decline", "propose"]
    proposed_date: Optional[str] = None
    proposed_time: Optional[str] = None
    message: Optional[str] = Field(default=None, max_length=2000)

    v_date = field_validator("proposed_date")(_check_date)


# ---------- Contact ----------
class ContactCreate(BaseModel):
    name: str = Field(min_length=2, max_length=120)
    company: Optional[str] = Field(default=None, max_length=160)
    email: EmailStr
    phone: Optional[str] = Field(default=None, max_length=40)
    subject: str = Field(min_length=2, max_length=200)
    message: str = Field(min_length=10, max_length=5000)
    website: Optional[str] = None  # honeypot

    v_strip = field_validator("name", "company", "phone", "subject", "message", mode="before")(_clean)


class ContactMessage(BaseModel):
    id: str
    reference: str
    name: str
    company: Optional[str] = None
    email: str
    phone: Optional[str] = None
    subject: str
    message: str
    status: MessageStatus = "new"
    notifications: Notifications = Notifications()
    created_at: str
    updated_at: str


class MessageUpdate(BaseModel):
    status: MessageStatus


# ---------- Shared responses ----------
class SubmissionReceipt(BaseModel):
    reference: str
    kind: Literal["quote", "demo", "contact"]
    business_email_status: str
    customer_email_status: str


class SiteConfig(BaseModel):
    business_name: str
    brand: str
    email: str
    phone: Optional[str] = None
    website: str
    service_area: str
    email_configured: bool
    today: str


class Overview(BaseModel):
    total_quotes: int
    new_quotes: int
    pending_demos: int
    total_demos: int
    new_messages: int
    total_messages: int
    email_configured: bool
    recent_quotes: list[Quote]
    recent_messages: list[ContactMessage]


class Me(BaseModel):
    user_id: str
    email: Optional[str] = None
    role: str


class TeamUser(BaseModel):
    user_id: str
    email: Optional[str] = None
    role: str


class TeamList(BaseModel):
    roles: list[str]
    users: list[TeamUser]


class RoleIn(BaseModel):
    role: str
