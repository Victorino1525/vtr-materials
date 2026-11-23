"""Server-side email templates. Every interpolated value is escaped; recipients come from records/config."""

import asyncio
from html import escape

from lib.catalog import DEMO_MODES, DEMO_TIMES, URGENCY, service_labels
from lib.email import send_email
from lib.settings import BRAND, BUSINESS_NAME, business_email, public_email, site_url


def _rows(pairs: list[tuple[str, str | None]]) -> str:
    out = []
    for label, value in pairs:
        if value in (None, ""):
            continue
        out.append(
            f'<tr><td style="padding:6px 12px 6px 0;color:#6b7280;font-size:13px;vertical-align:top;white-space:nowrap">{escape(label)}</td>'
            f'<td style="padding:6px 0;color:#111827;font-size:14px;white-space:pre-wrap">{escape(str(value))}</td></tr>'
        )
    return f'<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">{"".join(out)}</table>'


def _button(href: str, label: str) -> str:
    return (f'<p style="margin:20px 0 0"><a href="{escape(href)}" style="background:#D4A000;color:#0B0B0B;'
            f'padding:10px 18px;text-decoration:none;font-weight:bold;font-size:14px">{escape(label)}</a></p>')


def _layout(heading: str, intro: str, details: str, footer_note: str = "", button: tuple[str, str] | None = None) -> str:
    url = site_url()
    link = _button(f"{url}/admin", "Open admin dashboard") if (url and footer_note == "admin") else ""
    if button:  # (label, href)
        link += _button(button[1], button[0])
    return (
        '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f4f6;padding:24px 0">'
        '<tr><td align="center"><table role="presentation" width="600" cellpadding="0" cellspacing="0" style="background:#ffffff;max-width:600px;width:100%">'
        '<tr><td style="background:#0B0B0B;padding:18px 24px;border-bottom:4px solid #D4A000;font-family:Arial,sans-serif">'
        f'<span style="color:#F5C400;font-weight:bold;font-size:18px;letter-spacing:2px">{escape(BRAND)}</span>'
        f'<span style="color:#ffffff;font-size:12px;padding-left:10px">{escape(BUSINESS_NAME)}</span></td></tr>'
        f'<tr><td style="padding:24px;font-family:Arial,sans-serif;color:#111827">'
        f'<h1 style="font-size:20px;margin:0 0 12px">{escape(heading)}</h1>'
        f'<p style="font-size:14px;line-height:1.6;margin:0 0 16px;color:#374151">{intro}</p>'
        f'{details}{link}</td></tr>'
        '<tr><td style="padding:16px 24px;background:#f9fafb;font-family:Arial,sans-serif;font-size:12px;color:#6b7280">'
        f'Sent by {escape(BRAND)} ({escape(BUSINESS_NAME)}), Southeast Texas. '
        f'Questions? Email <a href="mailto:{escape(public_email())}" style="color:#9a7400">{escape(public_email())}</a>.</td></tr>'
        '</table></td></tr></table>'
    )


async def _send_pair(business: tuple[str, str], customer: tuple[str, str] | None, customer_to: str | None) -> dict:
    tasks = [send_email(to=business_email(), subject=business[0], html=business[1])]
    if customer and customer_to:
        tasks.append(send_email(to=customer_to, subject=customer[0], html=customer[1]))
    results = await asyncio.gather(*tasks)
    return {"business": results[0], "customer": results[1] if len(results) > 1 else "not_applicable"}


def _files(doc: dict) -> str:
    atts = doc.get("attachments") or []
    return ", ".join(f'{a["filename"]}' for a in atts) if atts else "None"


async def notify_quote(q: dict) -> dict:
    details = _rows([
        ("Reference", q["reference"]), ("Name", q["full_name"]), ("Company", q["company"]),
        ("Email", q["email"]), ("Phone", q["phone"]), ("Services", ", ".join(service_labels(q["services"]))),
        ("Project location", q["project_location"]), ("Preferred date", q.get("preferred_date")),
        ("Est. components / welds", q.get("estimated_quantity")), ("Urgency", URGENCY.get(q.get("urgency") or "", None)),
        ("Specifications", q.get("specifications")), ("Description", q["project_description"]),
        ("Attachments", _files(q)),
    ])
    biz = (f"New quote request {q['reference']} — {q['company']}",
           _layout("New quote request", "A new quote request was submitted on the website.", details, "admin"))
    cust = (f"We received your quote request ({q['reference']})",
            _layout("Thank you — your request is in",
                    f"Hello {escape(q['full_name'])}, thank you for contacting {escape(BRAND)}. Your quote request has been received "
                    f"and will be reviewed. Your reference number is <strong>{escape(q['reference'])}</strong>.",
                    _rows([("Services", ", ".join(service_labels(q["services"]))), ("Project location", q["project_location"])])))
    return await _send_pair(biz, cust, q["email"])


async def notify_demo(d: dict) -> dict:
    details = _rows([
        ("Reference", d["reference"]), ("Name", d["full_name"]), ("Company", d["company"]),
        ("Email", d["email"]), ("Phone", d["phone"]), ("Services of interest", ", ".join(service_labels(d["services"]))),
        ("Preferred date", d["preferred_date"]), ("Preferred time", DEMO_TIMES.get(d["preferred_time"], d["preferred_time"])),
        ("Format", DEMO_MODES.get(d["mode"], d["mode"])), ("Location", d["location"]),
        ("Comments", d.get("comments")), ("Attachments", _files(d)),
    ])
    biz = (f"New demo request {d['reference']} — {d['company']}",
           _layout("New demonstration request", "A new demo / technical consultation request needs your review.", details, "admin"))
    cust = (f"Demo request received ({d['reference']}) — pending confirmation",
            _layout("Your demo request was received",
                    f"Hello {escape(d['full_name'])}, thank you for your interest in {escape(BRAND)}. Your request is "
                    f"<strong>pending review</strong> and is not a confirmed appointment yet. We will email you once it is approved "
                    f"or if another time is proposed. Reference: <strong>{escape(d['reference'])}</strong>.",
                    _rows([("Preferred date", d["preferred_date"]),
                           ("Preferred time", DEMO_TIMES.get(d["preferred_time"], d["preferred_time"])),
                           ("Format", DEMO_MODES.get(d["mode"], d["mode"]))])))
    return await _send_pair(biz, cust, d["email"])


async def notify_demo_status(d: dict, calendar_url: str | None = None) -> str:
    status = d["status"]
    msg = d.get("admin_message")
    button = ("Add to calendar", calendar_url) if (status == "approved" and calendar_url) else None
    if status == "approved":
        heading = "Your demonstration is confirmed"
        intro = f"Hello {escape(d['full_name'])}, your {escape(BRAND)} demonstration request has been <strong>approved</strong>."
        rows = [("Date", d.get("confirmed_date") or d["preferred_date"]),
                ("Time", DEMO_TIMES.get(d.get("confirmed_time") or d["preferred_time"], d.get("confirmed_time") or d["preferred_time"])),
                ("Format", DEMO_MODES.get(d["mode"], d["mode"])), ("Location", d["location"])]
    elif status == "declined":
        heading = "Update on your demonstration request"
        intro = (f"Hello {escape(d['full_name'])}, unfortunately we are unable to accommodate your demonstration request "
                 "at this time. You are welcome to submit a new request or contact us directly.")
        rows = []
    else:
        heading = "A different time has been proposed"
        intro = (f"Hello {escape(d['full_name'])}, we would like to propose an alternative time for your demonstration. "
                 "Please reply to this email to confirm or suggest another option.")
        rows = [("Proposed date", d.get("proposed_date")),
                ("Proposed time", DEMO_TIMES.get(d.get("proposed_time") or "", d.get("proposed_time")))]
    rows = [("Reference", d["reference"])] + rows + [("Message from VTR", msg)]
    return await send_email(to=d["email"], subject=f"{heading} ({d['reference']})", html=_layout(heading, intro, _rows(rows), button=button))


async def notify_demo_confirmed_business(d: dict, calendar_url: str | None) -> str:
    rows = [("Reference", d["reference"]), ("Company", d["company"]), ("Contact", f"{d['full_name']} - {d['email']} - {d['phone']}"),
            ("Date", d.get("confirmed_date")), ("Time", DEMO_TIMES.get(d.get("confirmed_time") or "", d.get("confirmed_time"))),
            ("Format", DEMO_MODES.get(d["mode"], d["mode"])), ("Location", d["location"])]
    intro = "You approved this demonstration. Use the button below to add it to your calendar (Google, Outlook or Apple)."
    return await send_email(to=business_email(), subject=f"Demo confirmed: {d['company']} on {d.get('confirmed_date')}",
                            html=_layout("Demo confirmed", intro, _rows(rows), "admin",
                                         button=("Add to calendar", calendar_url) if calendar_url else None))


async def notify_report(q: dict, report: dict, link: str, message: str | None) -> str:
    intro = (f"Hello {escape(q['full_name'])}, your inspection report from {escape(BRAND)} is ready. "
             "Use the button below to download it. This private link expires in 30 days.")
    rows = _rows([("Reference", q["reference"]), ("File", report["filename"]), ("Message from VTR", message)])
    return await send_email(to=q["email"], subject=f"Your inspection report is ready ({q['reference']})",
                            html=_layout("Your report is ready", intro, rows, button=("Download report", link)))


async def notify_contact(m: dict) -> dict:
    details = _rows([
        ("Reference", m["reference"]), ("Name", m["name"]), ("Company", m.get("company")),
        ("Email", m["email"]), ("Phone", m.get("phone")), ("Subject", m["subject"]), ("Message", m["message"]),
    ])
    biz = (f"New website message: {m['subject']}",
           _layout("New contact message", "A new message was submitted through the website contact form.", details, "admin"))
    return await _send_pair(biz, None, None)


async def notify_stale_quotes(quotes: list[dict]) -> str:
    from datetime import datetime, timezone
    now = datetime.now(timezone.utc)
    items = []
    for q in quotes:
        try:
            age = (now - datetime.fromisoformat(q["created_at"])).days
        except ValueError:
            age = "?"
        items.append(
            '<tr><td style="padding:8px 10px 8px 0;border-bottom:1px solid #eee;font-size:13px;font-family:monospace">'
            f'{escape(q["reference"])}</td><td style="padding:8px 10px;border-bottom:1px solid #eee;font-size:14px">'
            f'<strong>{escape(q["company"])}</strong><br><span style="color:#6b7280;font-size:12px">{escape(q["full_name"])} - '
            f'{escape(q["phone"])} - {escape(", ".join(service_labels(q["services"])))}</span></td>'
            f'<td style="padding:8px 0;border-bottom:1px solid #eee;font-size:13px;color:#9a3412;white-space:nowrap">{age} days</td></tr>')
    table = f'<table role="presentation" cellpadding="0" cellspacing="0" style="width:100%;border-collapse:collapse">{"".join(items)}</table>'
    n = len(quotes)
    intro = f"{n} quote request{'s are' if n != 1 else ' is'} still marked <strong>New</strong> after more than 2 days. Oldest first:"
    return await send_email(to=business_email(), subject=f"Morning follow-up: {n} quote request{'s' if n != 1 else ''} waiting",
                            html=_layout("Quote requests waiting for follow-up", intro, table, "admin"))
