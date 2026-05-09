from sqlalchemy.orm import Session
from sqlalchemy import desc

from backend.models.artist import Artist
from backend.models.song import Song
from backend.models.album import Album


class ArtistService:

    @staticmethod
    def get_artist_detail(db: Session, artist_id: int) -> dict | None:
        artist = db.query(Artist).filter(Artist.id == artist_id).first()
        if not artist:
            return None
        return {
            "id": artist.id,
            "name": artist.name,
            "avatar_url": artist.avatar_url,
            "description": artist.description,
            "created_at": artist.created_at.isoformat() if artist.created_at else None,
        }

    @staticmethod
    def get_artist_songs(db: Session, artist_id: int, limit: int = 30, offset: int = 0) -> list:
        artist = db.query(Artist).filter(Artist.id == artist_id).first()
        artist_name = artist.name if artist else "未知歌手"

        songs = (
            db.query(Song, Album.name.label("album_name"))
            .join(Album, Song.album_id == Album.id, isouter=True)
            .filter(Song.artist_id == artist_id)
            .order_by(desc(Song.created_at))
            .offset(offset)
            .limit(limit)
            .all()
        )

        result = []
        for song, album_name in songs:
            result.append({
                "id": song.id,
                "title": song.title,
                "artist_id": song.artist_id,
                "artist_name": artist_name,
                "album_id": song.album_id,
                "album_name": album_name,
                "duration": song.duration,
                "cover_url": song.cover_url,
                "is_hot": song.is_hot,
            })
        return result

    @staticmethod
    def get_artist_albums(db: Session, artist_id: int) -> list:
        albums = (
            db.query(Album)
            .filter(Album.artist_id == artist_id)
            .order_by(desc(Album.publish_date))
            .all()
        )
        return [
            {
                "id": a.id,
                "name": a.name,
                "artist_id": a.artist_id,
                "cover_url": a.cover_url,
                "publish_date": a.publish_date.isoformat() if a.publish_date else None,
                "description": a.description,
            }
            for a in albums
        ]

    @staticmethod
    def get_recommend_artists(db: Session, limit: int = 6) -> list:
        artists = db.query(Artist).limit(limit).all()
        return [
            {
                "id": a.id,
                "name": a.name,
                "avatar_url": a.avatar_url,
            }
            for a in artists
        ]
