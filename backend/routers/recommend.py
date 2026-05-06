"""
推荐相关 API 路由
提供首页推荐数据接口，包括推荐歌单、新歌速递、推荐歌手
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.recommend_service import RecommendService
from backend.utils.response import success

router = APIRouter(prefix="/api/v1/recommend", tags=["推荐"])


@router.get("/playlists")
def get_recommend_playlists(limit: int = 8, db: Session = Depends(get_db)):
    """
    获取推荐歌单列表
    返回标记为推荐的歌单，默认8个
    """
    result = RecommendService.get_recommend_playlists(db, limit)
    return success(result)


@router.get("/new-songs")
def get_new_songs(limit: int = 12, db: Session = Depends(get_db)):
    """
    获取新歌速递
    按创建时间倒序返回最新上架歌曲，默认12首
    """
    result = RecommendService.get_new_songs(db, limit)
    return success(result)


@router.get("/artists")
def get_recommend_artists(limit: int = 6, db: Session = Depends(get_db)):
    """
    获取推荐歌手
    返回推荐歌手列表，默认6位
    """
    result = RecommendService.get_recommend_artists(db, limit)
    return success(result)
