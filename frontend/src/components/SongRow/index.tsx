/**
 * 歌曲行组件
 * 在歌曲列表中展示单首歌曲信息，支持点击播放
 */
import { PlayCircleOutlined } from '@ant-design/icons';
import { usePlayerStore } from '@/store/playerStore';
import { formatDuration } from '@/utils/format';
import type { Song } from '@/types';
import styles from './index.module.less';

interface SongRowProps {
  /** 歌曲数据 */
  song: Song;
  /** 序号 */
  index: number;
  /** 是否显示序号 */
  showIndex?: boolean;
  /** 所在歌曲列表（用于播放上下文） */
  songList?: Song[];
}

export default function SongRow({ song, index, showIndex = true, songList }: SongRowProps) {
  const { play, currentSong, isPlaying } = usePlayerStore();
  const isCurrent = currentSong?.id === song.id;

  const handlePlay = () => {
    play(song, songList);
  };

  return (
    <div
      className={`${styles.row} ${isCurrent ? styles.active : ''}`}
      onDoubleClick={handlePlay}
    >
      {showIndex && (
        <span className={styles.index}>
          {isCurrent && isPlaying ? (
            <span className={styles.playing}>▶</span>
          ) : (
            index + 1
          )}
        </span>
      )}
      <div className={styles.info}>
        <div className={`${styles.title} text-ellipsis`}>{song.title}</div>
        <div className={`${styles.artist} text-ellipsis`}>
          {song.artistName}
          {song.albumName && ` - ${song.albumName}`}
        </div>
      </div>
      <span className={styles.duration}>{formatDuration(song.duration)}</span>
      <button className={styles.playBtn} onClick={handlePlay} title="播放">
        <PlayCircleOutlined />
      </button>
    </div>
  );
}
