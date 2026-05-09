from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.search_service import SearchService
from backend.utils.response import paginated, error

router = APIRouter(prefix="/api/v1/search", tags=["搜索"])


@router.get("")
def search(
    keyword: str = Query(..., min_length=1, max_length=100),
    type: str = Query("song", pattern="^(song|artist|album)$"),
    limit: int = Query(30, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    result = SearchService.search(db, keyword, type, limit, offset)
    return paginated(
        result["list"],
        result["total"],
        result["page"],
        result["pageSize"],
    )
