/**
 * 专辑详情页
 * 展示专辑封面、信息、歌曲列表
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { getAlbumDetail } from '@/api/album';
import SongList from '@/components/SongList';
import EmptyState from '@/components/EmptyState';
import { Skeleton, message } from 'antd';
import type { Album } from '@/types';
import styles from './index.module.less';

export default function AlbumDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getAlbumDetail(Number(id))
      .then((res) => setAlbum(res.data?.data || null))
      .catch((err) => {
        console.error('加载专辑详情失败:', err);
        message.error('加载专辑详情失败');
      })
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className={styles.detail}>
        <div className={styles.header}>
          <Skeleton.Image active style={{ width: 200, height: 200, borderRadius: 12 }} />
          <div style={{ flex: 1, marginLeft: 24 }}>
            <Skeleton active paragraph={{ rows: 3 }} />
          </div>
        </div>
      </div>
    );
  }

  if (!album) {
    return <EmptyState message="专辑不存在" />;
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

      <div className={styles.header}>
        <div className={styles.cover}>
          <img
            src={album.coverUrl || '/covers/default.svg'}
            alt={album.name}
          />
        </div>
        <div className={styles.info}>
          <h1 className={styles.name}>{album.name}</h1>
          <div className={styles.meta}>
            <span className={styles.artistName}>{album.artistName}</span>
            {album.publishDate && (
              <span className={styles.date}>{album.publishDate}</span>
            )}
          </div>
          {album.description && (
            <p className={styles.description}>{album.description}</p>
          )}
        </div>
      </div>

      {(album.songs?.length || 0) > 0 ? (
        <SongList
          songs={album.songs || []}
          title={`歌曲列表 (${album.songs?.length || 0}首)`}
        />
      ) : (
        <EmptyState message="专辑暂无歌曲" />
      )}
    </motion.div>
  );
}
