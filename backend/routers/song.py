"""
歌曲相关 API 路由
提供歌曲详情查询、音频流式播放、歌词获取等接口
"""
from fastapi import APIRouter, Depends, Request
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.song_service import SongService
from backend.services.lyric_service import LyricService
from backend.utils.response import success, error
from backend.utils.stream import get_audio_path, stream_audio

router = APIRouter(prefix="/api/v1/songs", tags=["歌曲"])


@router.get("/{song_id}")
def get_song_detail(song_id: int, db: Session = Depends(get_db)):
    """
    获取歌曲详情
    路径参数 song_id 为歌曲ID
    返回歌曲完整信息，包括歌手名、专辑名等
    """
    result = SongService.get_song_detail(db, song_id)
    if not result:
        return error(code=40001, message="歌曲未找到")
    return success(result)


@router.get("/{song_id}/stream")
def stream_song(song_id: int, request: Request, db: Session = Depends(get_db)):
    """
    音频流式播放接口
    支持 HTTP Range 请求，允许浏览器音频播放器拖拽进度条
    无 Range 头返回完整文件（200），有 Range 头返回分段内容（206）
    """
    song = SongService.get_song_detail(db, song_id)
    if not song:
        return error(code=40001, message="歌曲未找到")

    file_path = get_audio_path(song["file_url"])
    if not file_path.exists():
        return error(code=40002, message="音频文件不存在")

    return stream_audio(file_path, request)


@router.get("/{song_id}/lyric")
def get_song_lyric(song_id: int, db: Session = Depends(get_db)):
    """
    获取歌曲歌词
    返回 LRC 格式歌词原文，前端负责解析和同步显示
    """
    result = LyricService.get_lyric_by_song_id(db, song_id)
    if not result:
        return error(code=40001, message="歌词未找到")
    return success(result)
