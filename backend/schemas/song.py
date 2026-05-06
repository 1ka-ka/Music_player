"""
歌曲相关 Pydantic 模型
用于 API 响应的歌曲数据序列化
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class SongOut(BaseModel):
    """歌曲列表中的简要信息（含歌手名和专辑名）"""
    id: int
    title: str
    artist_id: int
    artist_name: Optional[str] = None
    album_id: Optional[int] = None
    album_name: Optional[str] = None
    duration: int = 0
    cover_url: Optional[str] = None
    is_hot: int = 0

    model_config = {"from_attributes": True}


class SongDetailOut(BaseModel):
    """歌曲详情，包含完整信息"""
    id: int
    title: str
    artist_id: int
    artist_name: Optional[str] = None
    album_id: Optional[int] = None
    album_name: Optional[str] = None
    duration: int = 0
    file_url: Optional[str] = None
    file_size: int = 0
    cover_url: Optional[str] = None
    is_hot: int = 0
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
