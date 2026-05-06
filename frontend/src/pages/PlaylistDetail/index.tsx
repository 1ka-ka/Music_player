/**
 * 歌单详情页
 * 展示歌单封面、信息、歌曲列表
 */
import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayCircleOutlined, ArrowLeftOutlined } from '@ant-design/icons';
import { getPlaylistDetail } from '@/api/playlist';
import SongList from '@/components/SongList';
import EmptyState from '@/components/EmptyState';
import { formatPlayCount } from '@/utils/format';
import { Skeleton, message } from 'antd';
import type { Playlist } from '@/types';
import styles from './index.module.less';

export default function PlaylistDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [playlist, setPlaylist] = useState<Playlist | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    getPlaylistDetail(Number(id))
      .then((res) => setPlaylist(res.data?.data || null))
      .catch((err) => {
        console.error('加载歌单详情失败:', err);
        message.error('加载歌单详情失败');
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

  if (!playlist) {
    return <EmptyState message="歌单不存在" description="该歌单可能已被删除" />;
  }

  return (
    <motion.div
      className={styles.detail}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
    >
      {/* 返回按钮 */}
      <button className={styles.backBtn} onClick={() => navigate(-1)}>
        <ArrowLeftOutlined /> 返回
      </button>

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
      {(playlist.songs?.length || 0) > 0 ? (
        <SongList
          songs={playlist.songs || []}
          title={`歌曲列表 (${playlist.songs?.length || 0}首)`}
        />
      ) : (
        <EmptyState message="歌单暂无歌曲" />
      )}
    </motion.div>
  );
}
