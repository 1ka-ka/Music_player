/**
 * 底部播放栏组件
 * 全局常驻底部，显示当前播放歌曲信息和控制按钮
 * 包含：封面、歌名、播放控制、进度条、音量、播放模式、播放列表按钮
 */
import { useEffect, useRef, useCallback } from 'react';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  SoundOutlined,
  RetweetOutlined,
  SwapOutlined,
  OrderedListOutlined,
} from '@ant-design/icons';
import { Howl } from 'howler';
import { usePlayerStore } from '@/store/playerStore';
import { formatDuration } from '@/utils/format';
import styles from './index.module.less';

/** 播放模式图标映射 */
const playModeConfig = {
  sequence: { icon: <RetweetOutlined />, label: '顺序播放' },
  loop: { icon: <RetweetOutlined style={{ color: '#ec4141' }} />, label: '单曲循环' },
  random: { icon: <SwapOutlined />, label: '随机播放' },
};

export default function PlayerBar() {
  const {
    currentSong,
    isPlaying,
    volume,
    playMode,
    currentTime,
    duration,
    playlist,
    pause,
    resume,
    next,
    prev,
    setVolume,
    setPlayMode,
    seekTo,
    setCurrentTime,
    setDuration,
    toggleQueue,
  } = usePlayerStore();

  const howlRef = useRef<Howl | null>(null);
  const rafRef = useRef<number>(0);

  /** 创建或更新 Howl 实例 */
  useEffect(() => {
    if (!currentSong) return;

    // 销毁旧的 Howl 实例
    if (howlRef.current) {
      howlRef.current.unload();
    }

    // 构建音频流 URL
    const streamUrl = `/api/v1/songs/${currentSong.id}/stream`;

    const howl = new Howl({
      src: [streamUrl],
      format: ['mp3'],
      html5: true, // 使用 HTML5 Audio 以支持流式播放和 Range 请求
      volume,
      onload: () => {
        setDuration(howl.duration());
      },
      onplay: () => {
        // 启动时间更新循环
        const updateTime = () => {
          setCurrentTime(howl.seek() as number);
          rafRef.current = requestAnimationFrame(updateTime);
        };
        rafRef.current = requestAnimationFrame(updateTime);
      },
      onpause: () => {
        cancelAnimationFrame(rafRef.current);
      },
      onstop: () => {
        cancelAnimationFrame(rafRef.current);
      },
      onend: () => {
        // 播放结束时根据播放模式决定下一步
        if (playMode === 'loop') {
          howl.seek(0);
          howl.play();
        } else {
          next();
        }
      },
    });

    howlRef.current = howl;
    howl.play();

    return () => {
      cancelAnimationFrame(rafRef.current);
    };
  }, [currentSong?.id]);

  /** 同步播放/暂停状态 */
  useEffect(() => {
    if (!howlRef.current) return;
    if (isPlaying) {
      howlRef.current.play();
    } else {
      howlRef.current.pause();
    }
  }, [isPlaying]);

  /** 同步音量 */
  useEffect(() => {
    if (howlRef.current) {
      howlRef.current.volume(volume);
    }
  }, [volume]);

  /** 进度条拖拽处理 */
  const handleProgressChange = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      if (!howlRef.current || !duration) return;
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      const newTime = ratio * duration;
      howlRef.current.seek(newTime);
      seekTo(newTime);
      setCurrentTime(newTime);
    },
    [duration]
  );

  /** 音量滑块处理 */
  const handleVolumeChange = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const rect = e.currentTarget.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      setVolume(ratio);
    },
    []
  );

  /** 切换播放模式 */
  const cyclePlayMode = useCallback(() => {
    const modes: Array<'sequence' | 'random' | 'loop'> = ['sequence', 'loop', 'random'];
    const idx = modes.indexOf(playMode);
    setPlayMode(modes[(idx + 1) % modes.length]);
  }, [playMode]);

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const modeConfig = playModeConfig[playMode];

  return (
    <div className={styles.playerBar}>
      {/* 左侧：封面和歌曲信息 */}
      <div className={styles.songInfo}>
        {currentSong ? (
          <>
            <div className={styles.cover}>
              <img
                src={currentSong.coverUrl || '/covers/default.svg'}
                alt={currentSong.title}
              />
            </div>
            <div className={styles.info}>
              <div className={styles.title}>{currentSong.title}</div>
              <div className={styles.artist}>{currentSong.artistName}</div>
            </div>
          </>
        ) : (
          <div className={styles.noSong}>未在播放</div>
        )}
      </div>

      {/* 中间：播放控制和进度条 */}
      <div className={styles.controls}>
        <div className={styles.buttons}>
          <button className={styles.btn} onClick={prev} title="上一首">
            <StepBackwardOutlined />
          </button>
          <button
            className={`${styles.btn} ${styles.playBtn}`}
            onClick={isPlaying ? pause : resume}
            title={isPlaying ? '暂停' : '播放'}
          >
            {isPlaying ? <PauseCircleOutlined /> : <PlayCircleOutlined />}
          </button>
          <button className={styles.btn} onClick={next} title="下一首">
            <StepForwardOutlined />
          </button>
        </div>
        <div className={styles.progressWrap}>
          <span className={styles.time}>{formatDuration(currentTime)}</span>
          <div className={styles.progressBar} onClick={handleProgressChange}>
            <div className={styles.progressTrack}>
              <div
                className={styles.progressFill}
                style={{ width: `${progress}%` }}
              />
              <div
                className={styles.progressThumb}
                style={{ left: `${progress}%` }}
              />
            </div>
          </div>
          <span className={styles.time}>{formatDuration(duration)}</span>
        </div>
      </div>

      {/* 右侧：音量、播放模式、播放列表 */}
      <div className={styles.extra}>
        <button className={styles.btn} onClick={cyclePlayMode} title={modeConfig.label}>
          {modeConfig.icon}
        </button>
        <div className={styles.volumeWrap}>
          <SoundOutlined />
          <div className={styles.volumeBar} onClick={handleVolumeChange}>
            <div className={styles.volumeTrack}>
              <div
                className={styles.volumeFill}
                style={{ width: `${volume * 100}%` }}
              />
            </div>
          </div>
        </div>
        <button
          className={styles.btn}
          onClick={toggleQueue}
          title="播放列表"
        >
          <OrderedListOutlined />
          {playlist.length > 0 && (
            <span className={styles.queueCount}>{playlist.length}</span>
          )}
        </button>
      </div>
    </div>
  );
}
