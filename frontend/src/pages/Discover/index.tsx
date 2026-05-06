/**
 * 发现页
 * 首页展示推荐歌单、新歌速递、推荐歌手
 */
import { useEffect, useState } from 'react';
import { getRecommendPlaylists, getNewSongs, getRecommendArtists } from '@/api/recommend';
import PlaylistCard from '@/components/PlaylistCard';
import SongList from '@/components/SongList';
import ArtistCard from '@/components/ArtistCard';
import type { Playlist, Song, Artist } from '@/types';
import styles from './index.module.less';

export default function Discover() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newSongs, setNewSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);

  /** 加载首页所有推荐数据 */
  useEffect(() => {
    Promise.all([
      getRecommendPlaylists(),
      getNewSongs(),
      getRecommendArtists(),
    ])
      .then(([plRes, songRes, artistRes]) => {
        setPlaylists(plRes.data?.data || []);
        setNewSongs(songRes.data?.data || []);
        setArtists(artistRes.data?.data || []);
      })
      .catch((err) => console.error('加载推荐数据失败:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return <div className={styles.loading}>加载中...</div>;
  }

  return (
    <div className={`${styles.discover} page-fade-in`}>
      {/* 推荐歌单 */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>推荐歌单</h2>
        <div className={styles.playlistGrid}>
          {playlists.map((pl) => (
            <PlaylistCard key={pl.id} playlist={pl} />
          ))}
        </div>
      </section>

      {/* 新歌速递 */}
      <section className={styles.section}>
        <SongList songs={newSongs} title="新歌速递" />
      </section>

      {/* 推荐歌手 */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>推荐歌手</h2>
        <div className={styles.artistGrid}>
          {artists.map((artist) => (
            <ArtistCard key={artist.id} artist={artist} />
          ))}
        </div>
      </section>
    </div>
  );
}
