import { useEffect, useRef, useCallback, useState } from 'react';
import {
  PlayCircleOutlined,
  PauseCircleOutlined,
  StepBackwardOutlined,
  StepForwardOutlined,
  SoundOutlined,
  MutedOutlined,
  RetweetOutlined,
  SwapOutlined,
  OrderedListOutlined,
} from '@ant-design/icons';
import { Howl } from 'howler';
import { usePlayerStore } from '@/store/playerStore';
import { formatDuration } from '@/utils/format';
import styles from './index.module.less';

const playModeConfig = {
  sequence: { icon: <RetweetOutlined />, label: '顺序播放' },
  loop: { icon: <RetweetOutlined style={{ color: '#ec4141' }} />, label: '单曲循环' },
  random: { icon: <SwapOutlined />, label: '随机播放' },
};

function useDragSlider(
  containerRef: React.RefObject<HTMLDivElement | null>,
  onChange: (ratio: number) => void
) {
  const [dragging, setDragging] = useState(false);

  const getRatio = useCallback(
    (clientX: number) => {
      const el = containerRef.current;
      if (!el) return 0;
      const rect = el.getBoundingClientRect();
      return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
    },
    [containerRef]
  );

  useEffect(() => {
    if (!dragging) return;

    const handleMove = (e: MouseEvent) => {
      e.preventDefault();
      onChange(getRatio(e.clientX));
    };
    const handleUp = () => setDragging(false);

    window.addEventListener('mousemove', handleMove);
    window.addEventListener('mouseup', handleUp);
    return () => {
      window.removeEventListener('mousemove', handleMove);
      window.removeEventListener('mouseup', handleUp);
    };
  }, [dragging, onChange, getRatio]);

  const startDrag = useCallback(
    (e: React.MouseEvent) => {
      e.preventDefault();
      setDragging(true);
      onChange(getRatio(e.clientX));
    },
    [onChange, getRatio]
  );

  return { dragging, startDrag };
}

export default function PlayerBar() {
  const currentSong = usePlayerStore((s) => s.currentSong);
  const isPlaying = usePlayerStore((s) => s.isPlaying);
  const volume = usePlayerStore((s) => s.volume);
  const playMode = usePlayerStore((s) => s.playMode);
  const currentTime = usePlayerStore((s) => s.currentTime);
  const duration = usePlayerStore((s) => s.duration);
  const playlist = usePlayerStore((s) => s.playlist);
  const pause = usePlayerStore((s) => s.pause);
  const resume = usePlayerStore((s) => s.resume);
  const next = usePlayerStore((s) => s.next);
  const prev = usePlayerStore((s) => s.prev);
  const setVolume = usePlayerStore((s) => s.setVolume);
  const setPlayMode = usePlayerStore((s) => s.setPlayMode);
  const seekTo = usePlayerStore((s) => s.seekTo);
  const setCurrentTime = usePlayerStore((s) => s.setCurrentTime);
  const setDuration = usePlayerStore((s) => s.setDuration);
  const toggleQueue = usePlayerStore((s) => s.toggleQueue);

  const howlRef = useRef<Howl | null>(null);
  const rafRef = useRef<number>(0);
  const playModeRef = useRef(playMode);
  const prevVolumeRef = useRef(volume);

  useEffect(() => {
    playModeRef.current = playMode;
  }, [playMode]);

  useEffect(() => {
    if (!currentSong) return;

    if (howlRef.current) {
      howlRef.current.unload();
      howlRef.current = null;
    }
    cancelAnimationFrame(rafRef.current);

    const streamUrl = `/api/v1/songs/${currentSong.id}/stream`;

    const howl = new Howl({
      src: [streamUrl],
      format: ['mp3'],
      html5: true,
      volume: usePlayerStore.getState().volume,
      onload: () => {
        setDuration(howl.duration());
      },
      onplay: () => {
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
        const mode = playModeRef.current;
        if (mode === 'loop') {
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
      if (howlRef.current) {
        howlRef.current.unload();
        howlRef.current = null;
      }
    };
  }, [currentSong?.id, currentSong, next, setDuration, setCurrentTime]);

  useEffect(() => {
    const howl = howlRef.current;
    if (!howl) return;
    if (isPlaying) {
      if (!howl.playing()) howl.play();
    } else {
      if (howl.playing()) howl.pause();
    }
  }, [isPlaying]);

  useEffect(() => {
    if (howlRef.current) {
      howlRef.current.volume(volume);
    }
  }, [volume]);

  const progressRef = useRef<HTMLDivElement>(null);
  const volumeRef = useRef<HTMLDivElement>(null);

  const handleProgressChange = useCallback(
    (ratio: number) => {
      const howl = howlRef.current;
      if (!howl || !duration) return;
      const newTime = ratio * duration;
      howl.seek(newTime);
      seekTo(newTime);
      setCurrentTime(newTime);
    },
    [duration, seekTo, setCurrentTime]
  );

  const handleVolumeChange = useCallback((ratio: number) => {
    setVolume(ratio);
  }, [setVolume]);

  const progressDrag = useDragSlider(progressRef, handleProgressChange);
  const volumeDrag = useDragSlider(volumeRef, handleVolumeChange);

  const cyclePlayMode = useCallback(() => {
    const modes: Array<'sequence' | 'random' | 'loop'> = ['sequence', 'loop', 'random'];
    const idx = modes.indexOf(playMode);
    setPlayMode(modes[(idx + 1) % modes.length]);
  }, [playMode, setPlayMode]);

  const toggleMute = useCallback(() => {
    if (volume > 0) {
      prevVolumeRef.current = volume;
      setVolume(0);
    } else {
      setVolume(prevVolumeRef.current || 0.7);
    }
  }, [volume, setVolume]);

  const handleProgressClick = useCallback(
    (e: React.MouseEvent<HTMLDivElement>) => {
      const el = progressRef.current;
      if (!el || !duration) return;
      const rect = el.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
      handleProgressChange(ratio);
    },
    [duration, handleProgressChange]
  );

  const progress = duration > 0 ? (currentTime / duration) * 100 : 0;
  const modeConfig = playModeConfig[playMode];

  return (
    <div className={styles.playerBar}>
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
          <div
            ref={progressRef}
            className={styles.progressBar}
            onClick={handleProgressClick}
            onMouseDown={progressDrag.startDrag}
          >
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

      <div className={styles.extra}>
        <button className={styles.btn} onClick={cyclePlayMode} title={modeConfig.label}>
          {modeConfig.icon}
        </button>
        <div className={styles.volumeWrap}>
          <button className={styles.muteBtn} onClick={toggleMute} title={volume > 0 ? '静音' : '取消静音'}>
            {volume > 0 ? <SoundOutlined /> : <MutedOutlined />}
          </button>
          <div
            ref={volumeRef}
            className={styles.volumeBar}
            onMouseDown={volumeDrag.startDrag}
          >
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
