/**
 * 专辑卡片组件
 * 展示专辑封面和名称，点击跳转专辑详情
 */
import { useNavigate } from 'react-router-dom';
import type { Album } from '@/types';
import styles from './index.module.less';

interface AlbumCardProps {
  album: Album;
}

export default function AlbumCard({ album }: AlbumCardProps) {
  const navigate = useNavigate();

  return (
    <div
      className={styles.card}
      onClick={() => navigate(`/album/${album.id}`)}
    >
      <div className={styles.coverWrap}>
        <img
          className={styles.cover}
          src={album.coverUrl || '/covers/default.svg'}
          alt={album.name}
        />
      </div>
      <div className={`${styles.name} text-ellipsis`}>{album.name}</div>
      <div className={`${styles.artist} text-ellipsis`}>{album.artistName}</div>
    </div>
  );
}
