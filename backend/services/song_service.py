from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.models.song import Song
from backend.models.artist import Artist
from backend.models.album import Album


class SongService:

    @staticmethod
    def get_song_detail(db: Session, song_id: int) -> dict | None:
        row = (
            db.query(Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(Song.id == song_id)
            .first()
        )
        if not row:
            return None

        song, artist_name, album_name = row
        return {
            "id": song.id,
            "title": song.title,
            "artist_id": song.artist_id,
            "artist_name": artist_name or "未知歌手",
            "album_id": song.album_id,
            "album_name": album_name,
            "duration": song.duration,
            "file_url": song.file_url,
            "file_size": song.file_size,
            "cover_url": song.cover_url,
            "is_hot": song.is_hot,
            "created_at": song.created_at.isoformat() if song.created_at else None,
        }

    @staticmethod
    def get_new_songs(db: Session, limit: int = 12) -> list:
        songs = (
            db.query(Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .order_by(desc(Song.created_at))
            .limit(limit)
            .all()
        )

        result = []
        for song, artist_name, album_name in songs:
            result.append({
                "id": song.id,
                "title": song.title,
                "artist_id": song.artist_id,
                "artist_name": artist_name or "未知歌手",
                "album_id": song.album_id,
                "album_name": album_name,
                "duration": song.duration,
                "cover_url": song.cover_url,
                "is_hot": song.is_hot,
            })
        return result

    @staticmethod
    def get_hot_songs(db: Session, limit: int = 12) -> list:
        songs = (
            db.query(Song, Artist.name.label("artist_name"), Album.name.label("album_name"))
            .join(Artist, Song.artist_id == Artist.id, isouter=True)
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(Song.is_hot == 1)
            .order_by(desc(Song.created_at))
            .limit(limit)
            .all()
        )

        result = []
        for song, artist_name, album_name in songs:
            result.append({
                "id": song.id,
                "title": song.title,
                "artist_id": song.artist_id,
                "artist_name": artist_name or "未知歌手",
                "album_id": song.album_id,
                "album_name": album_name,
                "duration": song.duration,
                "cover_url": song.cover_url,
                "is_hot": song.is_hot,
            })
        return result
