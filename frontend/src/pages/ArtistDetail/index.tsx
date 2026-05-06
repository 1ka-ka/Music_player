/**
 * 歌手详情页
 * 展示歌手信息、热门歌曲、专辑列表
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { getArtistDetail, getArtistSongs, getArtistAlbums } from '@/api/artist';
import SongList from '@/components/SongList';
import AlbumCard from '@/components/AlbumCard';
import EmptyState from '@/components/EmptyState';
import { Skeleton, message } from 'antd';
import type { Artist, Song, Album } from '@/types';
import styles from './index.module.less';

export default function ArtistDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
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
      .catch((err) => {
        console.error('加载歌手详情失败:', err);
        message.error('加载歌手详情失败');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className={styles.detail}>
        <div className={styles.header}>
          <Skeleton.Avatar active size={180} shape="circle" />
          <div style={{ flex: 1, marginLeft: 24 }}>
            <Skeleton active paragraph={{ rows: 3 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!artist) {
    return <EmptyState message="歌手不存在" />;
  }

  return (
    <motion.div
      className={styles.detail}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      <button className={styles.backBtn} onClick={() => navigate(-1)}>
        <ArrowLeftOutlined /> 返回
      </button>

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
      {songs.length > 0 ? (
        <section className={styles.section}>
          <SongList songs={songs} title="热门歌曲" />
        </section>
      ) : (
        <EmptyState message="暂无歌曲" />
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
    </motion.div>
  );
}
