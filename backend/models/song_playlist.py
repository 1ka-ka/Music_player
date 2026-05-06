"""
歌曲-歌单关联模型
对应数据库 song_playlist 表，实现歌曲与歌单的多对多关系
"""
from sqlalchemy import Column, BigInteger, Integer, DateTime, ForeignKey, UniqueConstraint, func
from backend.database import Base


class SongPlaylist(Base):
    """歌曲-歌单关联表 ORM 模型"""
    __tablename__ = "song_playlist"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    song_id = Column(BigInteger, ForeignKey("songs.id"), nullable=False)
    playlist_id = Column(BigInteger, ForeignKey("playlists.id"), nullable=False)
    sort_order = Column(Integer, default=0, comment="排序")
    created_at = Column(DateTime, server_default=func.now())

    # 同一歌曲在同一歌单中只能出现一次
    __table_args__ = (
        UniqueConstraint("song_id", "playlist_id", name="uk_song_playlist"),
    )
