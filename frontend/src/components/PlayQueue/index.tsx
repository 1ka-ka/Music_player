/**
 * 播放列表抽屉组件
 * 右侧滑出抽屉，展示当前播放队列
 * 支持切歌、删除、清空操作
 */
import { usePlayerStore } from '@/store/playerStore';
import { CloseOutlined, DeleteOutlined } from '@ant-design/icons';
import styles from './index.module.less';

export default function PlayQueue() {
  const {
    playlist,
    currentIndex,
    currentSong,
    queueVisible,
    play,
    removeFromPlaylist,
    clearPlaylist,
    toggleQueue,
  } = usePlayerStore();

  if (!queueVisible) return null;

  return (
    <>
      {/* 遮罩层 */}
      <div className={styles.overlay} onClick={toggleQueue} />

      {/* 抽屉 */}
      <div className={styles.drawer}>
        <div className={styles.header}>
          <span className={styles.title}>
            播放列表 ({playlist.length})
          </span>
          <div className={styles.actions}>
            <button className={styles.actionBtn} onClick={clearPlaylist} title="清空列表">
              <DeleteOutlined /> 清空
            </button>
            <button className={styles.closeBtn} onClick={toggleQueue}>
              <CloseOutlined />
            </button>
          </div>
        </div>

        <div className={styles.list}>
          {playlist.map((song, index) => (
            <div
              key={`${song.id}-${index}`}
              className={`${styles.item} ${index === currentIndex ? styles.active : ''}`}
              onClick={() => play(song, playlist)}
            >
              <span className={styles.index}>
                {index === currentIndex && currentSong?.id === song.id ? (
                  <span className={styles.playing}>▶</span>
                ) : (
                  index + 1
                )}
              </span>
              <span className={styles.songTitle}>{song.title}</span>
              <span className={styles.songArtist}>{song.artistName}</span>
              <button
                className={styles.removeBtn}
                onClick={(e) => {
                  e.stopPropagation();
                  removeFromPlaylist(index);
                }}
                title="移除"
              >
                <CloseOutlined />
              </button>
            </div>
          ))}

          {playlist.length === 0 && (
            <div className={styles.empty}>播放列表为空</div>
          )}
        </div>
      </div>
    </>
  );
}
