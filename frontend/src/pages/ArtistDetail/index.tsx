/**
 * 歌手详情页
 * 展示歌手信息、热门歌曲、专辑列表
 */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getArtistDetail, getArtistSongs, getArtistAlbums } from '@/api/artist';
import SongList from '@/components/SongList';
import AlbumCard from '@/components/AlbumCard';
import type { Artist, Song, Album } from '@/types';
import styles from './index.module.less';

export default function ArtistDetail() {
  const { id } = useParams<{ id: string }>();
  const [artist, setArtist] = useState<Artist | null>(null);
  const [songs, setSongs] = useState<Song[]>([]);
  const [albums, setAlbums] = useState<Album[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    Promise.all([
      getArtistDetail(Number(id)),
      getArtistSongs(Number(id)),
      getArtistAlbums(Number(id)),
    ])
      .then(([artistRes, songRes, albumRes]) => {
        setArtist(artistRes.data?.data || null);
        setSongs(songRes.data?.data || []);
        setAlbums(albumRes.data?.data || []);
      })
      .catch((err) => console.error('加载歌手详情失败:', err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className={styles.loading}>加载中...</div>;
  if (!artist) return <div className={styles.empty}>歌手不存在</div>;

  return (
    <div className={`${styles.detail} page-fade-in`}>
      {/* 歌手头部 */}
      <div className={styles.header}>
        <div className={styles.avatar}>
          <img
            src={artist.avatarUrl || '/avatars/default.svg'}
            alt={artist.name}
          />
        </div>
        <div className={styles.info}>
          <h1 className={styles.name}>{artist.name}</h1>
          {artist.description && (
            <p className={styles.description}>{artist.description}</p>
          )}
        </div>
      </div>

      {/* 热门歌曲 */}
      {songs.length > 0 && (
        <section className={styles.section}>
          <SongList songs={songs} title="热门歌曲" />
        </section>
      )}

      {/* 专辑列表 */}
      {albums.length > 0 && (
        <section className={styles.section}>
          <h2 className={styles.sectionTitle}>专辑</h2>
          <div className={styles.albumGrid}>
            {albums.map((album) => (
              <AlbumCard key={album.id} album={album} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
