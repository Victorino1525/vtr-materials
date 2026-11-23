"""Customer attachments: validated (type, size, signature) and stored privately in MongoDB GridFS.
Only admin routes can read them back."""

import re
from pathlib import PurePath

from bson import ObjectId
from fastapi import HTTPException, UploadFile
from motor.motor_asyncio import AsyncIOMotorGridFSBucket

from lib.db import db

MAX_FILE_BYTES = 10 * 1024 * 1024
MAX_FILES = 5
ALLOWED_EXT = {".pdf", ".png", ".jpg", ".jpeg", ".webp", ".heic", ".doc", ".docx",
               ".xls", ".xlsx", ".csv", ".txt", ".dwg", ".dxf"}
_SIGNATURES = {
    ".pdf": (b"%PDF",), ".png": (b"\x89PNG",), ".jpg": (b"\xff\xd8\xff",), ".jpeg": (b"\xff\xd8\xff",),
    ".docx": (b"PK",), ".xlsx": (b"PK",), ".webp": (b"RIFF",), ".doc": (b"\xd0\xcf\x11\xe0",), ".xls": (b"\xd0\xcf\x11\xe0",),
}

bucket = AsyncIOMotorGridFSBucket(db, bucket_name="attachments")


def _safe_name(name: str) -> str:
    base = PurePath(name or "file").name
    base = re.sub(r"[^A-Za-z0-9._ -]", "_", base).strip() or "file"
    return base[-120:]


async def store_uploads(files: list[UploadFile], kind: str, reference: str) -> list[dict]:
    files = [f for f in files if f and f.filename]
    if len(files) > MAX_FILES:
        raise HTTPException(status_code=422, detail=f"You can attach up to {MAX_FILES} files.")
    prepared = []
    for f in files:
        name = _safe_name(f.filename)
        ext = PurePath(name).suffix.lower()
        if ext not in ALLOWED_EXT:
            raise HTTPException(status_code=422, detail=f"File type not allowed: {name}")
        data = await f.read(MAX_FILE_BYTES + 1)
        if len(data) > MAX_FILE_BYTES:
            raise HTTPException(status_code=422, detail=f"File too large (max 10 MB): {name}")
        if not data:
            raise HTTPException(status_code=422, detail=f"File is empty: {name}")
        sigs = _SIGNATURES.get(ext)
        if sigs and not any(data.startswith(s) for s in sigs):
            raise HTTPException(status_code=422, detail=f"File content does not match its type: {name}")
        prepared.append((name, data, f.content_type or "application/octet-stream"))
    out = []
    for name, data, ctype in prepared:
        fid = await bucket.upload_from_stream(name, data, metadata={"kind": kind, "reference": reference, "content_type": ctype})
        out.append({"id": str(fid), "filename": name, "size": len(data), "content_type": ctype})
    return out


async def read_file(file_id: str) -> tuple[bytes, str, str]:
    try:
        oid = ObjectId(file_id)
    except Exception:
        raise HTTPException(status_code=404, detail="File not found")
    try:
        stream = await bucket.open_download_stream(oid)
    except Exception:
        raise HTTPException(status_code=404, detail="File not found")
    data = await stream.read()
    meta = stream.metadata or {}
    return data, stream.filename, meta.get("content_type", "application/octet-stream")


async def delete_files(attachments: list[dict]) -> None:
    for a in attachments or []:
        try:
            await bucket.delete(ObjectId(a["id"]))
        except Exception:
            pass
