"""
歌单服务层
处理歌单相关的业务逻辑，包括查询歌单列表、歌单详情（含歌曲）等
"""
from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.models.playlist import Playlist
from backend.models.song_playlist import SongPlaylist
from backend.models.song import Song
from backend.models.artist import Artist
from backend.models.album import Album


class PlaylistService:
    """歌单业务逻辑服务"""

    @staticmethod
    def get_playlists(db: Session, page: int = 1, page_size: int = 20) -> dict:
        """
        获取歌单列表（分页）
        :param db: 数据库会话
        :param page: 页码
        :param page_size: 每页条数
        :return: 分页结果
        """
        query = db.query(Playlist).order_by(desc(Playlist.play_count))
        total = query.count()
        playlists = query.offset((page - 1) * page_size).limit(page_size).all()

        items = [
            {
                "id": p.id,
                "name": p.name,
                "cover_url": p.cover_url,
                "creator": p.creator,
                "play_count": p.play_count,
                "is_recommend": p.is_recommend,
            }
            for p in playlists
        ]
        return {"list": items, "total": total, "page": page, "pageSize": page_size}

    @staticmethod
    def get_playlist_detail(db: Session, playlist_id: int) -> dict | None:
        """
        获取歌单详情，包含歌单内所有歌曲
        :param db: 数据库会话
        :param playlist_id: 歌单ID
        :return: 歌单详情字典（含歌曲列表）
        """
        playlist = db.query(Playlist).filter(Playlist.id == playlist_id).first()
        if not playlist:
            return None

        # 查询歌单中的歌曲（按 sort_order 排序）
        song_playlist_rows = (
            db.query(SongPlaylist, Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Song, SongPlaylist.song_id == Song.id)
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(SongPlaylist.playlist_id == playlist_id)
            .order_by(SongPlaylist.sort_order)
            .all()
        )

        song_list = []
        for sp, song, artist_name, album_name in song_playlist_rows:
            song_list.append({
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

        return {
            "id": playlist.id,
            "name": playlist.name,
            "cover_url": playlist.cover_url,
            "description": playlist.description,
            "creator": playlist.creator,
            "play_count": playlist.play_count,
            "is_recommend": playlist.is_recommend,
            "songs": song_list,
            "created_at": playlist.created_at.isoformat() if playlist.created_at else None,
        }

    @staticmethod
    def get_recommend_playlists(db: Session, limit: int = 8) -> list:
        """
        获取推荐歌单列表
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌单列表
        """
        playlists = (
            db.query(Playlist)
            .filter(Playlist.is_recommend == 1)
            .order_by(desc(Playlist.play_count))
            .limit(limit)
            .all()
        )
        return [
            {
                "id": p.id,
                "name": p.name,
                "cover_url": p.cover_url,
                "creator": p.creator,
                "play_count": p.play_count,
                "is_recommend": p.is_recommend,
            }
            for p in playlists
        ]
