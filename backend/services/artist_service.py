"""
歌手服务层
处理歌手相关的业务逻辑，包括查询歌手详情、歌手歌曲、歌手专辑等
"""
from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.models.artist import Artist
from backend.models.song import Song
from backend.models.album import Album


class ArtistService:
    """歌手业务逻辑服务"""

    @staticmethod
    def get_artist_detail(db: Session, artist_id: int) -> dict | None:
        """
        获取歌手详情
        :param db: 数据库会话
        :param artist_id: 歌手ID
        :return: 歌手详情字典
        """
        artist = db.query(Artist).filter(Artist.id == artist_id).first()
        if not artist:
            return None
        return {
            "id": artist.id,
            "name": artist.name,
            "avatar_url": artist.avatar_url,
            "description": artist.description,
            "created_at": artist.created_at.isoformat() if artist.created_at else None,
        }

    @staticmethod
    def get_artist_songs(db: Session, artist_id: int, limit: int = 30, offset: int = 0) -> list:
        """
        获取歌手的歌曲列表
        :param db: 数据库会话
        :param artist_id: 歌手ID
        :param limit: 返回条数
        :param offset: 偏移量
        :return: 歌曲列表
        """
        songs = (
            db.query(Song, Album.name.label("album_name"))
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(Song.artist_id == artist_id)
            .order_by(desc(Song.created_at))
            .offset(offset)
            .limit(limit)
            .all()
        )

        result = []
        for song, album_name in songs:
            result.append({
                "id": song.id,
                "title": song.title,
                "artist_id": song.artist_id,
                "artist_name": db.query(Artist).get(artist_id).name if db.query(Artist).get(artist_id) else "未知歌手",
                "album_id": song.album_id,
                "album_name": album_name,
                "duration": song.duration,
                "cover_url": song.cover_url,
                "is_hot": song.is_hot,
            })
        return result

    @staticmethod
    def get_artist_albums(db: Session, artist_id: int) -> list:
        """
        获取歌手的专辑列表
        :param db: 数据库会话
        :param artist_id: 歌手ID
        :return: 专辑列表
        """
        albums = (
            db.query(Album)
            .filter(Album.artist_id == artist_id)
            .order_by(desc(Album.publish_date))
            .all()
        )
        return [
            {
                "id": a.id,
                "name": a.name,
                "artist_id": a.artist_id,
                "cover_url": a.cover_url,
                "publish_date": a.publish_date.isoformat() if a.publish_date else None,
                "description": a.description,
            }
            for a in albums
        ]

    @staticmethod
    def get_recommend_artists(db: Session, limit: int = 6) -> list:
        """
        获取推荐歌手列表（按ID取前N个作为推荐）
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌手列表
        """
        artists = db.query(Artist).limit(limit).all()
        return [
            {
                "id": a.id,
                "name": a.name,
                "avatar_url": a.avatar_url,
            }
            for a in artists
        ]
