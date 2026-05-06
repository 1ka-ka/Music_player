"""
歌单相关 Pydantic 模型
用于 API 响应的歌单数据序列化
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class PlaylistOut(BaseModel):
    """歌单列表中的简要信息"""
    id: int
    name: str
    cover_url: Optional[str] = None
    creator: Optional[str] = "系统"
    play_count: int = 0
    is_recommend: int = 0

    model_config = {"from_attributes": True}


class PlaylistDetailOut(BaseModel):
    """歌单详情，包含歌曲列表"""
    id: int
    name: str
    cover_url: Optional[str] = None
    description: Optional[str] = None
    creator: Optional[str] = "系统"
    play_count: int = 0
    is_recommend: int = 0
    songs: list = []
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
