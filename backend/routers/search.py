"""
搜索相关 API 路由
提供关键词搜索接口，支持搜索歌曲、歌手、专辑
"""
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.search_service import SearchService
from backend.utils.response import paginated

router = APIRouter(prefix="/api/v1/search", tags=["搜索"])


@router.get("")
def search(
    keyword: str,
    type: str = "song",
    limit: int = 30,
    offset: int = 0,
    db: Session = Depends(get_db),
):
    """
    搜索接口
    - keyword: 搜索关键词（必填）
    - type: 搜索类型，可选 song/artist/album，默认 song
    - limit: 返回条数，默认30
    - offset: 偏移量，默认0
    """
    result = SearchService.search(db, keyword, type, limit, offset)
    return paginated(
        result["list"],
        result["total"],
        result["page"],
        result["pageSize"],
    )
