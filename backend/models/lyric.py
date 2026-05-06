"""
歌词模型
对应数据库 lyrics 表，存储 LRC 格式歌词，与歌曲一对一关系
"""
from sqlalchemy import Column, BigInteger, Text, DateTime, ForeignKey, func
from backend.database import Base


class Lyric(Base):
    """歌词表 ORM 模型"""
    __tablename__ = "lyrics"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    song_id = Column(BigInteger, ForeignKey("songs.id"), nullable=False, unique=True, comment="歌曲ID")
    lrc_content = Column(Text, nullable=False, comment="LRC格式歌词原文")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
