"""
歌曲服务层
处理歌曲相关的业务逻辑，包括查询歌曲详情、获取新歌列表等
"""
from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.models.song import Song
from backend.models.artist import Artist
from backend.models.album import Album


class SongService:
    """歌曲业务逻辑服务"""

    @staticmethod
    def get_song_detail(db: Session, song_id: int) -> dict | None:
        """
        获取歌曲详情，关联查询歌手名和专辑名
        :param db: 数据库会话
        :param song_id: 歌曲ID
        :return: 歌曲详情字典，不存在返回 None
        """
        song = db.query(Song).filter(Song.id == song_id).first()
        if not song:
            return None

        # 关联查询歌手名
        artist = db.query(Artist).filter(Artist.id == song.artist_id).first()
        artist_name = artist.name if artist else "未知歌手"

        # 关联查询专辑名
        album_name = None
        if song.album_id:
            album = db.query(Album).filter(Album.id == song.album_id).first()
            album_name = album.name if album else None

        return {
            "id": song.id,
            "title": song.title,
            "artist_id": song.artist_id,
            "artist_name": artist_name,
            "album_id": song.album_id,
            "album_name": album_name,
            "duration": song.duration,
            "file_url": song.file_url,
            "file_size": song.file_size,
            "cover_url": song.cover_url,
            "is_hot": song.is_hot,
            "created_at": song.created_at.isoformat() if song.created_at else None,
        }

    @staticmethod
    def get_new_songs(db: Session, limit: int = 12) -> list:
        """
        获取最新上架歌曲列表（按创建时间倒序）
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌曲列表
        """
        songs = (
            db.query(Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .order_by(desc(Song.created_at))
            .limit(limit)
            .all()
        )

        result = []
        for song, artist_name, album_name in songs:
            result.append({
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
        return result

    @staticmethod
    def get_hot_songs(db: Session, limit: int = 12) -> list:
        """
        获取热门歌曲列表
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌曲列表
        """
        songs = (
            db.query(Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(Song.is_hot == 1)
            .order_by(desc(Song.created_at))
            .limit(limit)
            .all()
        )

        result = []
        for song, artist_name, album_name in songs:
            result.append({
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
        return result
