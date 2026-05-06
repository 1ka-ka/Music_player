/**
 * 发现页
 * 首页展示推荐歌单、新歌速递、推荐歌手
 * 使用 Framer Motion 实现卡片入场动画
 */
import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { getRecommendPlaylists, getNewSongs, getRecommendArtists } from '@/api/recommend';
import PlaylistCard from '@/components/PlaylistCard';
import SongList from '@/components/SongList';
import ArtistCard from '@/components/ArtistCard';
import EmptyState from '@/components/EmptyState';
import { Skeleton, message } from 'antd';
import type { Playlist, Song, Artist } from '@/types';
import styles from './index.module.less';

/** Framer Motion 列表子项动画变体 */
const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.05, duration: 0.3 },
  }),
};

export default function Discover() {
  const [playlists, setPlaylists] = useState<Playlist[]>([]);
  const [newSongs, setNewSongs] = useState<Song[]>([]);
  const [artists, setArtists] = useState<Artist[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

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
      .catch((err) => {
        console.error('加载推荐数据失败:', err);
        setError(true);
        message.error('加载推荐数据失败，请检查网络连接');
      })
      .finally(() => setLoading(false));
  }, []);

  /** 骨架屏加载状态 */
  if (loading) {
    return (
      <div className={styles.discover}>
        <section className={styles.section}>
          <Skeleton.Input active style={{ width: 200, height: 28, marginBottom: 16 }} />
          <div className={styles.skeletonGrid}>
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className={styles.skeletonCard}>
                <Skeleton.Image active style={{ width: '100%', height: 160 }} />
                <Skeleton active paragraph={{ rows: 1 }} title={{ width: '60%' }} />
              </div>
            ))}
          </div>
        </section>
      </div>
    );
  }

  if (error) {
    return <EmptyState message="加载失败" description="请刷新页面重试" />;
  }

  return (
    <div className={styles.discover}>
      {/* 推荐歌单 */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>推荐歌单</h2>
        {playlists.length > 0 ? (
          <div className={styles.playlistGrid}>
            {playlists.map((pl, i) => (
              <motion.div
                key={pl.id}
                custom={i}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <PlaylistCard playlist={pl} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState message="暂无推荐歌单" />
        )}
      </section>

      {/* 新歌速递 */}
      <section className={styles.section}>
        {newSongs.length > 0 ? (
          <SongList songs={newSongs} title="新歌速递" />
        ) : (
          <EmptyState message="暂无新歌" />
        )}
      </section>

      {/* 推荐歌手 */}
      <section className={styles.section}>
        <h2 className={styles.sectionTitle}>推荐歌手</h2>
        {artists.length > 0 ? (
          <div className={styles.artistGrid}>
            {artists.map((artist, i) => (
              <motion.div
                key={artist.id}
                custom={i}
                variants={itemVariants}
                initial="hidden"
                animate="visible"
              >
                <ArtistCard artist={artist} />
              </motion.div>
            ))}
          </div>
        ) : (
          <EmptyState message="暂无推荐歌手" />
        )}
      </section>
    </div>
  );
}
