/**
 * 歌曲列表组件
 * 展示歌曲列表，包含表头和播放全部按钮
 */
import { PlayCircleOutlined } from '@ant-design/icons';
import { usePlayerStore } from '@/store/playerStore';
import SongRow from '@/components/SongRow';
import type { Song } from '@/types';
import styles from './index.module.less';

interface SongListProps {
  /** 歌曲列表数据 */
  songs: Song[];
  /** 列表标题 */
  title?: string;
  /** 是否显示序号 */
  showIndex?: boolean;
}

export default function SongList({ songs, title, showIndex = true }: SongListProps) {
  const { play, addToPlaylist } = usePlayerStore();

  /** 播放全部：将列表中所有歌曲加入播放列表并播放第一首 */
  const handlePlayAll = () => {
    if (songs.length === 0) return;
    addToPlaylist(songs);
    play(songs[0], songs);
  };

  return (
    <div className={styles.songList}>
      {title && (
        <div className={styles.header}>
          <h3 className={styles.title}>{title}</h3>
          <button className={styles.playAllBtn} onClick={handlePlayAll}>
            <PlayCircleOutlined /> 播放全部
          </button>
        </div>
      )}
      <div className={styles.list}>
        {songs.map((song, index) => (
          <SongRow
            key={song.id}
            song={song}
            index={index}
            showIndex={showIndex}
            songList={songs}
          />
        ))}
      </div>
    </div>
  );
}
