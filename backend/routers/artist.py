"""
歌手相关 API 路由
提供歌手详情、歌手歌曲列表、歌手专辑列表等接口
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.artist_service import ArtistService
from backend.utils.response import success, error

router = APIRouter(prefix="/api/v1/artists", tags=["歌手"])


@router.get("/{artist_id}")
def get_artist_detail(artist_id: int, db: Session = Depends(get_db)):
    """
    获取歌手详情
    返回歌手基本信息，包括头像、简介等
    """
    result = ArtistService.get_artist_detail(db, artist_id)
    if not result:
        return error(code=40001, message="歌手未找到")
    return success(result)


@router.get("/{artist_id}/songs")
def get_artist_songs(
    artist_id: int,
    limit: int = 30,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    """
    获取歌手的歌曲列表
    支持分页参数 limit 和 offset
    """
    result = ArtistService.get_artist_songs(db, artist_id, limit, offset)
    return success(result)


@router.get("/{artist_id}/albums")
def get_artist_albums(artist_id: int, db: Session = Depends(get_db)):
    """
    获取歌手的专辑列表
    按发行日期倒序排列
    """
    result = ArtistService.get_artist_albums(db, artist_id)
    return success(result)
