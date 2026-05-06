"""
歌手相关 Pydantic 模型
用于 API 响应的歌手数据序列化
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class ArtistOut(BaseModel):
    """歌手列表中的简要信息"""
    id: int
    name: str
    avatar_url: Optional[str] = None

    model_config = {"from_attributes": True}


class ArtistDetailOut(BaseModel):
    """歌手详情，包含简介等完整信息"""
    id: int
    name: str
    avatar_url: Optional[str] = None
    description: Optional[str] = None
    created_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
