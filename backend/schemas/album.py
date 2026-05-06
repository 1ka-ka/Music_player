"""
专辑相关 Pydantic 模型
用于 API 响应的专辑数据序列化
"""
from pydantic import BaseModel
from typing import Optional
from datetime import date, datetime


class AlbumOut(BaseModel):
    """专辑列表中的简要信息"""
    id: int
    name: str
    artist_id: int
    cover_url: Optional[str] = None
    publish_date: Optional[date] = None

    model_config = {"from_attributes": True}


class AlbumDetailOut(BaseModel):
    """专辑详情，包含歌手名和简介"""
    id: int
    name: str
    artist_id: int
    artist_name: Optional[str] = None
    cover_url: Optional[str] = None
    publish_date: Optional[date] = None
    description: Optional[str] = None
    songs: list = []
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
