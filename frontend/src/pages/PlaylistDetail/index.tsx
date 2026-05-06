/**
 * 歌单详情页
 * 展示歌单封面、信息、歌曲列表
 */
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { PlayCircleOutlined } from '@ant-design/icons';
import { getPlaylistDetail } from '@/api/playlist';
import SongList from '@/components/SongList';
import { formatPlayCount } from '@/utils/format';
import type { Playlist } from '@/types';
import styles from './index.module.less';

export default function PlaylistDetail() {
  const { id } = useParams<{ id: string }>();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPlaylistDetail(Number(id))
      .then((res) => setPlaylist(res.data?.data || null))
      .catch((err) => console.error('加载歌单详情失败:', err))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className={styles.loading}>加载中...</div>;
  if (!playlist) return <div className={styles.empty}>歌单不存在</div>;

  return (
    <div className={`${styles.detail} page-fade-in`}>
      {/* 歌单头部信息 */}
      <div className={styles.header}>
        <div className={styles.cover}>
          <img
            src={playlist.coverUrl || '/covers/default.svg'}
            alt={playlist.name}
          />
        </div>
        <div className={styles.info}>
          <h1 className={styles.name}>{playlist.name}</h1>
          <div className={styles.meta}>
            <span className={styles.creator}>by {playlist.creator || '系统'}</span>
            <span className={styles.count}>
              <PlayCircleOutlined /> {formatPlayCount(playlist.playCount || 0)} 次播放
            </span>
          </div>
          {playlist.description && (
            <p className={styles.description}>{playlist.description}</p>
          )}
        </div>
      </div>

      {/* 歌曲列表 */}
      <SongList
        songs={playlist.songs || []}
        title={`歌曲列表 (${playlist.songs?.length || 0}首)`}
      />
    </div>
  );
}
