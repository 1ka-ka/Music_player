import os
from pathlib import Path
from fastapi import Request
from fastapi.responses import StreamingResponse, Response

from backend.config import MUSIC_DIR

CHUNK_SIZE = 64 * 1024

_MIME_MAP = {
    ".mp3": "audio/mpeg",
    ".wav": "audio/wav",
    ".ogg": "audio/ogg",
    ".flac": "audio/flac",
}


def get_audio_path(file_url: str) -> Path:
    relative = file_url.lstrip("/")
    return MUSIC_DIR / relative.replace("music/", "", 1)


def _get_mime(file_path: Path) -> str:
    return _MIME_MAP.get(file_path.suffix.lower(), "audio/mpeg")


def stream_audio(file_path: Path, request: Request) -> Response:
    file_size = os.path.getsize(file_path)
    mime = _get_mime(file_path)
    range_header = request.headers.get("range")

    if not range_header:
        def iter_file():
            with open(file_path, "rb") as f:
                try:
                    while chunk := f.read(CHUNK_SIZE):
                        yield chunk
                except GeneratorExit:
                    pass

        return StreamingResponse(
            iter_file(),
            media_type=mime,
            headers={
                "Accept-Ranges": "bytes",
                "Content-Length": str(file_size),
            },
        )

    range_match = range_header.replace("bytes=", "").strip()
    parts = range_match.split("-", 1)

    try:
        start_str = parts[0].strip()
        end_str = parts[1].strip() if len(parts) > 1 else ""
        start = int(start_str) if start_str else 0
        end = int(end_str) if end_str else file_size - 1
    except (ValueError, IndexError):
        return Response(
            status_code=416,
            headers={"Content-Range": f"bytes */{file_size}"},
        )

    start = max(0, start)
    end = min(end, file_size - 1)

    if start > end or start >= file_size:
        return Response(
            status_code=416,
            headers={"Content-Range": f"bytes */{file_size}"},
        )

    content_length = end - start + 1

    def iter_range():
        with open(file_path, "rb") as f:
            f.seek(start)
            remaining = content_length
            try:
                while remaining > 0:
                    chunk_size = min(CHUNK_SIZE, remaining)
                    data = f.read(chunk_size)
                    if not data:
                        break
                    remaining -= len(data)
                    yield data
            except GeneratorExit:
                pass

    return StreamingResponse(
        iter_range(),
        status_code=206,
        media_type=mime,
        headers={
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Length": str(content_length),
        },
    )
