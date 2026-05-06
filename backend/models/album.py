"""
专辑模型
对应数据库 albums 表，存储专辑基本信息，关联歌手
"""
from sqlalchemy import Column, BigInteger, String, Text, Date, DateTime, ForeignKey, func
from backend.database import Base


class Album(Base):
    """专辑表 ORM 模型"""
    __tablename__ = "albums"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    name = Column(String(200), nullable=False, comment="专辑名")
    artist_id = Column(BigInteger, ForeignKey("artists.id"), nullable=False, comment="歌手ID")
    cover_url = Column(String(500), comment="封面URL")
    publish_date = Column(Date, comment="发行日期")
    description = Column(Text, comment="简介")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
