"""Service catalog ids shared with frontend/src/content/services.ts (keep slugs in sync)."""

SERVICES: dict[str, str] = {
    "pmi-xrf": "Positive Material Identification (PMI/XRF)",
    "libs": "LIBS Testing",
    "oes": "Optical Emission Spectroscopy (OES)",
    "hardness": "Hardness Testing",
    "ferrite": "Ferrite Testing",
    "pt": "Liquid Penetrant Testing (PT)",
    "traceability": "Material Verification & Traceability",
}

URGENCY: dict[str, str] = {
    "standard": "Standard scheduling",
    "soon": "Within 1 week",
    "urgent": "Within 48 hours",
}

DEMO_TIMES: dict[str, str] = {
    "morning": "Morning (8 AM - 11 AM)",
    "midday": "Midday (11 AM - 2 PM)",
    "afternoon": "Afternoon (2 PM - 5 PM)",
}

DEMO_MODES: dict[str, str] = {"onsite": "On-site", "virtual": "Virtual"}


def service_labels(ids: list[str]) -> list[str]:
    return [SERVICES.get(i, i) for i in ids]
