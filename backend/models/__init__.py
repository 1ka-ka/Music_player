"""
数据模型包初始化
导入所有模型以确保 Base.metadata.create_all 能创建全部表
"""
from backend.models.artist import Artist
from backend.models.album import Album
from backend.models.song import Song
from backend.models.playlist import Playlist
from backend.models.song_playlist import SongPlaylist
from backend.models.lyric import Lyric
