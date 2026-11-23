"""Calendar invite (.ics) for approved demos. Times are VTR's local time (America/Chicago), written as UTC."""

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from lib.catalog import DEMO_MODES, service_labels
from lib.settings import BRAND, business_email

TZ = ZoneInfo("America/Chicago")
WINDOWS = {"morning": (8, 0), "midday": (11, 0), "afternoon": (14, 0)}
DURATION = timedelta(hours=1)


def _esc(text: str) -> str:
    return text.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\r", "").replace("\n", "\\n")


def _fold(line: str) -> str:
    out, cur = [], line
    while len(cur.encode()) > 74:
        cut = 74
        while len(cur[:cut].encode()) > 74:
            cut -= 1
        out.append(cur[:cut])
        cur = " " + cur[cut:]
    out.append(cur)
    return "\r\n".join(out)


def build_ics(d: dict) -> str:
    date = d.get("confirmed_date") or d["preferred_date"]
    slot = d.get("confirmed_time") or d["preferred_time"]
    h, m = WINDOWS.get(slot, (9, 0))
    y, mo, dd = (int(x) for x in date.split("-"))
    start = datetime(y, mo, dd, h, m, tzinfo=TZ).astimezone(ZoneInfo("UTC"))
    end = start + DURATION
    fmt = "%Y%m%dT%H%M%SZ"
    mode = DEMO_MODES.get(d["mode"], d["mode"])
    company = d["company"]
    where = d["location"] if d["mode"] != "virtual" else f"Virtual ({d['location']})"
    desc = (f"{BRAND} demonstration ({mode}) for {d['company']}.\n"
            f"Contact: {d['full_name']} - {d['email']} - {d['phone']}\n"
            f"Services: {', '.join(service_labels(d['services']))}\nReference: {d['reference']}\n"
            f"Start time is within the requested window; VTR will confirm exact timing.")
    lines = [
        "BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//VTR NDT//Demo Requests//EN", "CALSCALE:GREGORIAN", "METHOD:PUBLISH",
        "BEGIN:VEVENT",
        f"UID:{d['id']}@vtrndt.com",
        f"DTSTAMP:{datetime.now(ZoneInfo('UTC')).strftime(fmt)}",
        f"DTSTART:{start.strftime(fmt)}",
        f"DTEND:{end.strftime(fmt)}",
        "SUMMARY:" + _esc(f"{BRAND} demo - {company}"),
        "LOCATION:" + _esc(where),
        f"DESCRIPTION:{_esc(desc)}",
        f"ORGANIZER;CN={_esc(BRAND)}:mailto:{business_email()}",
        "STATUS:CONFIRMED",
        "END:VEVENT", "END:VCALENDAR",
    ]
    return "\r\n".join(_fold(line) for line in lines) + "\r\n"
