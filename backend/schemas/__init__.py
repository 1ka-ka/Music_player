"""
Pydantic 数据传输模型包
定义 API 请求/响应的数据结构，自动校验和序列化
"""
from backend.schemas.artist import ArtistOut, ArtistDetailOut
from backend.schemas.album import AlbumOut, AlbumDetailOut
from backend.schemas.song import SongOut, SongDetailOut
from backend.schemas.playlist import PlaylistOut, PlaylistDetailOut
from backend.schemas.lyric import LyricOut
