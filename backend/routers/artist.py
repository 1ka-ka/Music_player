from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.artist_service import ArtistService
from backend.utils.response import success, error

router = APIRouter(prefix="/api/v1/artists", tags=["歌手"])


@router.get("/{artist_id}")
def get_artist_detail(artist_id: int, db: Session = Depends(get_db)):
    result = ArtistService.get_artist_detail(db, artist_id)
    if not result:
        return error(code=40001, message="歌手未找到")
    return success(result)


@router.get("/{artist_id}/songs")
def get_artist_songs(
    artist_id: int,
    limit: int = Query(30, ge=1, le=100),
    offset: int = Query(0, ge=0),
    db: Session = Depends(get_db),
):
    result = ArtistService.get_artist_songs(db, artist_id, limit, offset)
    return success(result)


@router.get("/{artist_id}/albums")
def get_artist_albums(artist_id: int, db: Session = Depends(get_db)):
    result = ArtistService.get_artist_albums(db, artist_id)
    return success(result)
