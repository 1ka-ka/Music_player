/**
 * 歌单卡片组件
 * 在发现页展示歌单封面和名称，点击跳转歌单详情
 */
import { useNavigate } from 'react-router-dom';
import { PlayCircleOutlined } from '@ant-design/icons';
import { formatPlayCount } from '@/utils/format';
import type { Playlist } from '@/types';
import styles from './index.module.less';

interface PlaylistCardProps {
  playlist: Playlist;
}

export default function PlaylistCard({ playlist }: PlaylistCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className={styles.card}
      onClick={() => navigate(`/playlist/${playlist.id}`)}
    >
      <div className={styles.coverWrap}>
        <img
          className={styles.cover}
          src={playlist.coverUrl || '/covers/default.svg'}
          alt={playlist.name}
        />
        <div className={styles.playCount}>
          <PlayCircleOutlined /> {formatPlayCount(playlist.playCount || 0)}
        </div>
        <div className={styles.playOverlay}>
          <PlayCircleOutlined className={styles.playIcon} />
        </div>
      </div>
      <div className={`${styles.name} text-ellipsis-2`}>{playlist.name}</div>
    </div>
  );
}
