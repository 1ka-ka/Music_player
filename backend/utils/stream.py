"""
音频流式播放辅助模块
处理 HTTP Range 请求，支持音频文件的分段传输和拖拽进度条
"""
import os
from pathlib import Path
from fastapi import Request
from fastapi.responses import StreamingResponse, Response

from backend.config import MUSIC_DIR


def get_audio_path(file_url: str) -> Path:
    """
    根据数据库中存储的 file_url 拼接出音频文件的完整物理路径
    :param file_url: 数据库中的相对路径，如 /music/song_001.mp3
    :return: 文件系统的绝对路径
    """
    relative = file_url.lstrip("/")
    return MUSIC_DIR / relative.replace("music/", "", 1)


def stream_audio(file_path: Path, request: Request) -> Response:
    """
    处理音频流式播放请求
    支持完整传输（200）和分段传输（206 Partial Content）
    浏览器音频播放器通过 Range 请求实现拖拽进度条

    :param file_path: 音频文件绝对路径
    :param request: FastAPI 请求对象，用于读取 Range 头
    :return: StreamingResponse 或 Response
    """
    file_size = os.path.getsize(file_path)
    range_header = request.headers.get("range")

    if not range_header:
        # 无 Range 头：返回完整文件
        def iter_file():
            with open(file_path, "rb") as f:
                while chunk := f.read(64 * 1024):
                    yield chunk

        return StreamingResponse(
            iter_file(),
            media_type="audio/mpeg",
            headers={
                "Accept-Ranges": "bytes",
                "Content-Length": str(file_size),
            },
        )

    # 解析 Range 头，格式如 "bytes=0-1023"
    range_match = range_header.replace("bytes=", "")
    start_str, end_str = range_match.split("-")
    start = int(start_str) if start_str else 0
    end = int(end_str) if end_str else file_size - 1

    # 边界校验
    if start >= file_size or end >= file_size:
        return Response(
            status_code=416,
            headers={"Content-Range": f"bytes */{file_size}"},
        )

    content_length = end - start + 1

    def iter_range():
        with open(file_path, "rb") as f:
            f.seek(start)
            remaining = content_length
            while remaining > 0:
                chunk_size = min(64 * 1024, remaining)
                data = f.read(chunk_size)
                if not data:
                    break
                remaining -= len(data)
                yield data

    return StreamingResponse(
        iter_range(),
        status_code=206,
        media_type="audio/mpeg",
        headers={
            "Content-Range": f"bytes {start}-{end}/{file_size}",
            "Accept-Ranges": "bytes",
            "Content-Length": str(content_length),
        },
    )
