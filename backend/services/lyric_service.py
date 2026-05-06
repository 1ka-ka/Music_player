"""
歌词服务层
处理歌词相关的业务逻辑，根据歌曲ID查询 LRC 格式歌词
"""
from sqlalchemy.orm import Session

from backend.models.lyric import Lyric


class LyricService:
    """歌词业务逻辑服务"""

    @staticmethod
    def get_lyric_by_song_id(db: Session, song_id: int) -> dict | None:
        """
        根据歌曲ID获取歌词
        :param db: 数据库会话
        :param song_id: 歌曲ID
        :return: 歌词字典，不存在返回 None
        """
        lyric = db.query(Lyric).filter(Lyric.song_id == song_id).first()
        if not lyric:
            return None
        return {
            "id": lyric.id,
            "song_id": lyric.song_id,
            "lrc_content": lyric.lrc_content,
            "updated_at": lyric.updated_at.isoformat() if lyric.updated_at else None,
        }
