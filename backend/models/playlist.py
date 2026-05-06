"""
歌单模型
对应数据库 playlists 表，存储歌单基本信息
"""
from sqlalchemy import Column, BigInteger, String, Text, SmallInteger, DateTime, func
from backend.database import Base


class Playlist(Base):
    """歌单表 ORM 模型"""
    __tablename__ = "playlists"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False, comment="歌单名")
    cover_url = Column(String(500), comment="封面URL")
    description = Column(Text, comment="简介")
    creator = Column(String(100), default="系统", comment="创建者")
    play_count = Column(BigInteger, default=0, comment="播放次数")
    is_recommend = Column(SmallInteger, default=0, comment="是否推荐")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
