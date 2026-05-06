"""
专辑服务层
处理专辑相关的业务逻辑，包括查询专辑详情（含歌曲列表）
"""
from sqlalchemy.orm import Session

from backend.models.album import Album
from backend.models.song import Song
from backend.models.artist import Artist


class AlbumService:
    """专辑业务逻辑服务"""

    @staticmethod
    def get_album_detail(db: Session, album_id: int) -> dict | None:
        """
        获取专辑详情，包含专辑下的所有歌曲
        :param db: 数据库会话
        :param album_id: 专辑ID
        :return: 专辑详情字典（含歌曲列表）
        """
        album = db.query(Album).filter(Album.id == album_id).first()
        if not album:
            return None

        # 查询歌手名
        artist = db.query(Artist).filter(Artist.id == album.artist_id).first()
        artist_name = artist.name if artist else "未知歌手"

        # 查询专辑下所有歌曲
        songs = (
            db.query(Song)
            .filter(Song.album_id == album_id)
            .order_by(Song.id)
            .all()
        )

        song_list = []
        for song in songs:
            song_list.append({
                "id": song.id,
                "title": song.title,
                "artist_id": song.artist_id,
                "artist_name": artist_name,
                "album_id": song.album_id,
                "album_name": album.name,
                "duration": song.duration,
                "cover_url": song.cover_url,
                "is_hot": song.is_hot,
            })

        return {
            "id": album.id,
            "name": album.name,
            "artist_id": album.artist_id,
            "artist_name": artist_name,
            "cover_url": album.cover_url,
            "publish_date": album.publish_date.isoformat() if album.publish_date else None,
            "description": album.description,
            "songs": song_list,
            "created_at": album.created_at.isoformat() if album.created_at else None,
        }
