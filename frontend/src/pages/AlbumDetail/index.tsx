/**
 * 专辑详情页
 * 展示专辑封面、信息、歌曲列表
 */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getAlbumDetail } from '@/api/album';
import SongList from '@/components/SongList';
import type { Album } from '@/types';
import styles from './index.module.less';

export default function AlbumDetail() {
  const { id } = useParams<{ id: string }>();
  const [album, setAlbum] = useState<Album | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getAlbumDetail(Number(id))
      .then((res) => setAlbum(res.data?.data || null))
      .catch((err) => console.error('加载专辑详情失败:', err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className={styles.loading}>加载中...</div>;
  if (!album) return <div className={styles.empty}>专辑不存在</div>;

  return (
    <div className={`${styles.detail} page-fade-in`}>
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

      <SongList
        songs={album.songs || []}
        title={`歌曲列表 (${album.songs?.length || 0}首)`}
      />
    </div>
  );
}
