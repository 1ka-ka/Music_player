"""
歌手模型
对应数据库 artists 表，存储歌手基本信息
"""
from sqlalchemy import Column, BigInteger, String, Text, DateTime, func
from backend.database import Base


class Artist(Base):
    """歌手表 ORM 模型"""
    __tablename__ = "artists"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    name = Column(String(100), nullable=False, comment="歌手名")
    avatar_url = Column(String(500), comment="头像URL")
    description = Column(Text, comment="简介")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
