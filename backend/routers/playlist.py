"""
歌单相关 API 路由
提供歌单列表（分页）和歌单详情（含歌曲）接口
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.playlist_service import PlaylistService
from backend.utils.response import success, error, paginated

router = APIRouter(prefix="/api/v1/playlists", tags=["歌单"])


@router.get("")
def get_playlists(
    page: int = 1,
    page_size: int = 20,
    db: Session = Depends(get_db),
):
    """
    获取歌单列表（分页）
    默认每页20条，按播放次数倒序排列
    """
    result = PlaylistService.get_playlists(db, page, page_size)
    return paginated(
        result["list"],
        result["total"],
        result["page"],
        result["pageSize"],
    )


@router.get("/{playlist_id}")
def get_playlist_detail(playlist_id: int, db: Session = Depends(get_db)):
    """
    获取歌单详情
    返回歌单完整信息，包含歌单内所有歌曲（按排序字段排列）
    """
    result = PlaylistService.get_playlist_detail(db, playlist_id)
    if not result:
        return error(code=40001, message="歌单未找到")
    return success(result)
