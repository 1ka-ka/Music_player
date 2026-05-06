/**
 * 歌手卡片组件
 * 展示歌手头像和名称，点击跳转歌手详情
 */
import { useNavigate } from 'react-router-dom';
import type { Artist } from '@/types';
import styles from './index.module.less';

interface ArtistCardProps {
  artist: Artist;
}

export default function ArtistCard({ artist }: ArtistCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className={styles.card}
      onClick={() => navigate(`/artist/${artist.id}`)}
    >
      <div className={styles.avatarWrap}>
        <img
          className={styles.avatar}
          src={artist.avatarUrl || '/avatars/default.svg'}
          alt={artist.name}
        />
      </div>
      <div className={`${styles.name} text-ellipsis`}>{artist.name}</div>
    </div>
  );
}
