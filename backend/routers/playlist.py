from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.playlist_service import PlaylistService
from backend.utils.response import success, error, paginated

router = APIRouter(prefix="/api/v1/playlists", tags=["歌单"])


@router.get("")
def get_playlists(
    page: int = Query(1, ge=1),
    page_size: int = Query(20, ge=1, le=100),
    db: Session = Depends(get_db),
):
    result = PlaylistService.get_playlists(db, page, page_size)
    return paginated(
        result["list"],
        result["total"],
        result["page"],
        result["pageSize"],
    )


@router.get("/{playlist_id}")
def get_playlist_detail(playlist_id: int, db: Session = Depends(get_db)):
    result = PlaylistService.get_playlist_detail(db, playlist_id)
    if not result:
        return error(code=40001, message="歌单未找到")
    return success(result)
