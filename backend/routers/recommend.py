from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.services.recommend_service import RecommendService
from backend.utils.response import success

router = APIRouter(prefix="/api/v1/recommend", tags=["推荐"])


@router.get("/playlists")
def get_recommend_playlists(limit: int = Query(8, ge=1, le=50), db: Session = Depends(get_db)):
    result = RecommendService.get_recommend_playlists(db, limit)
    return success(result)


@router.get("/new-songs")
def get_new_songs(limit: int = Query(12, ge=1, le=50), db: Session = Depends(get_db)):
    result = RecommendService.get_new_songs(db, limit)
    return success(result)


@router.get("/artists")
def get_recommend_artists(limit: int = Query(6, ge=1, le=50), db: Session = Depends(get_db)):
    result = RecommendService.get_recommend_artists(db, limit)
    return success(result)
