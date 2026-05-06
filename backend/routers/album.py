"""
专辑相关 API 路由
提供专辑详情查询接口
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.album_service import AlbumService
from backend.utils.response import success, error

router = APIRouter(prefix="/api/v1/albums", tags=["专辑"])


@router.get("/{album_id}")
def get_album_detail(album_id: int, db: Session = Depends(get_db)):
    """
    获取专辑详情
    返回专辑完整信息，包含专辑下的所有歌曲列表
    """
    result = AlbumService.get_album_detail(db, album_id)
    if not result:
        return error(code=40001, message="专辑未找到")
    return success(result)
