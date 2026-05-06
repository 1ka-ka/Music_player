"""
歌曲模型
对应数据库 songs 表，存储歌曲基本信息，关联歌手和专辑
"""
from sqlalchemy import Column, BigInteger, String, Integer, SmallInteger, DateTime, ForeignKey, func
from backend.database import Base


class Song(Base):
    """歌曲表 ORM 模型"""
    __tablename__ = "songs"

    id = Column(BigInteger, primary_key=True, autoincrement=True)
    title = Column(String(200), nullable=False, comment="歌曲名")
    artist_id = Column(BigInteger, ForeignKey("artists.id"), nullable=False, comment="歌手ID")
    album_id = Column(BigInteger, ForeignKey("albums.id"), comment="专辑ID")
    duration = Column(Integer, nullable=False, default=0, comment="时长(秒)")
    file_url = Column(String(500), nullable=False, comment="音频文件路径")
    file_size = Column(BigInteger, default=0, comment="文件大小(字节)")
    cover_url = Column(String(500), comment="封面URL")
    is_hot = Column(SmallInteger, default=0, comment="是否热门")
    created_at = Column(DateTime, server_default=func.now())
    updated_at = Column(DateTime, server_default=func.now(), onupdate=func.now())
