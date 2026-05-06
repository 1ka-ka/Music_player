"""
歌词相关 Pydantic 模型
用于 API 响应的歌词数据序列化
"""
from pydantic import BaseModel
from typing import Optional
from datetime import datetime


class LyricOut(BaseModel):
    """歌词信息"""
    id: int
    song_id: int
    lrc_content: str
    updated_at: Optional[datetime] = None

    model_config = {"from_attributes": True}
