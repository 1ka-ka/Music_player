"""
推荐服务层
处理首页推荐相关的业务逻辑，聚合推荐歌单、新歌速递、推荐歌手
"""
from sqlalchemy.orm import Session

from backend.services.playlist_service import PlaylistService
from backend.services.song_service import SongService
from backend.services.artist_service import ArtistService


class RecommendService:
    """推荐业务逻辑服务"""

    @staticmethod
    def get_recommend_playlists(db: Session, limit: int = 8) -> list:
        """
        获取推荐歌单列表
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌单列表
        """
        return PlaylistService.get_recommend_playlists(db, limit)

    @staticmethod
    def get_new_songs(db: Session, limit: int = 12) -> list:
        """
        获取新歌速递
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌曲列表
        """
        return SongService.get_new_songs(db, limit)

    @staticmethod
    def get_recommend_artists(db: Session, limit: int = 6) -> list:
        """
        获取推荐歌手
        :param db: 数据库会话
        :param limit: 返回条数
        :return: 歌手列表
        """
        return ArtistService.get_recommend_artists(db, limit)
