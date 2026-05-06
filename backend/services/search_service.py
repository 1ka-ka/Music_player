"""
搜索服务层
处理搜索相关的业务逻辑，支持按歌曲名、歌手名、专辑名搜索
"""
from sqlalchemy.orm import Session
from sqlalchemy import or_

from backend.models.song import Song
from backend.models.artist import Artist
from backend.models.album import Album


class SearchService:
    """搜索业务逻辑服务"""

    @staticmethod
    def search(
        db: Session,
        keyword: str,
        search_type: str = "song",
        limit: int = 30,
        offset: int = 0,
    ) -> dict:
        """
        搜索功能：根据关键词搜索歌曲/歌手/专辑
        :param db: 数据库会话
        :param keyword: 搜索关键词
        :param search_type: 搜索类型 song/artist/album
        :param limit: 返回条数
        :param offset: 偏移量
        :return: 搜索结果
        """
        if not keyword or not keyword.strip():
            return {"list": [], "total": 0, "page": 1, "pageSize": limit}

        keyword = f"%{keyword.strip()}%"

        if search_type == "artist":
            return SearchService._search_artists(db, keyword, limit, offset)
        elif search_type == "album":
            return SearchService._search_albums(db, keyword, limit, offset)
        else:
            return SearchService._search_songs(db, keyword, limit, offset)

    @staticmethod
    def _search_songs(db: Session, keyword: str, limit: int, offset: int) -> dict:
        """搜索歌曲：匹配歌曲名或歌手名"""
        query = (
            db.query(Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(or_(Song.title.like(keyword), Artist.name.like(keyword)))
        )

        total = query.count()
        results = query.offset(offset).limit(limit).all()

        items = []
        for song, artist_name, album_name in results:
            items.append({
                "id": song.id,
                "title": song.title,
                "artist_id": song.artist_id,
                "artist_name": artist_name or "未知歌手",
                "album_id": song.album_id,
                "album_name": album_name,
                "duration": song.duration,
                "cover_url": song.cover_url,
                "is_hot": song.is_hot,
            })

        page = (offset // limit) + 1 if limit > 0 else 1
        return {"list": items, "total": total, "page": page, "pageSize": limit}

    @staticmethod
    def _search_artists(db: Session, keyword: str, limit: int, offset: int) -> dict:
        """搜索歌手：匹配歌手名"""
        query = db.query(Artist).filter(Artist.name.like(keyword))
        total = query.count()
        results = query.offset(offset).limit(limit).all()

        items = [
            {
                "id": a.id,
                "name": a.name,
                "avatar_url": a.avatar_url,
            }
            for a in results
        ]
        page = (offset // limit) + 1 if limit > 0 else 1
        return {"list": items, "total": total, "page": page, "pageSize": limit}

    @staticmethod
    def _search_albums(db: Session, keyword: str, limit: int, offset: int) -> dict:
        """搜索专辑：匹配专辑名或歌手名"""
        query = (
            db.query(Album, Artist.name.label("artist_name"))
            .join(Artist, Album.artist_id == Artist.id, isouter=True)
            .filter(or_(Album.name.like(keyword), Artist.name.like(keyword)))
        )
        total = query.count()
        results = query.offset(offset).limit(limit).all()

        items = []
        for album, artist_name in results:
            items.append({
                "id": album.id,
                "name": album.name,
                "artist_id": album.artist_id,
                "artist_name": artist_name or "未知歌手",
                "cover_url": album.cover_url,
                "publish_date": album.publish_date.isoformat() if album.publish_date else None,
            })
        page = (offset // limit) + 1 if limit > 0 else 1
        return {"list": items, "total": total, "page": page, "pageSize": limit}
