import { useEffect, useRef, useState, useMemo } from 'react';
import { parseLrc, findCurrentLyricIndex } from '@/utils/lyric';
import { usePlayerStore } from '@/store/playerStore';
import styles from './index.module.less';

interface LyricViewProps {
  lrcContent: string;
}

export default function LyricView({ lrcContent }: LyricViewProps) {
  const currentTime = usePlayerStore((s) => s.currentTime);
  const lyrics = useMemo(() => (lrcContent ? parseLrc(lrcContent) : []), [lrcContent]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const prevActiveRef = useRef(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  const idx = useMemo(
    () => (lyrics.length > 0 ? findCurrentLyricIndex(lyrics, currentTime) : -1),
    [lyrics, currentTime]
  );

  useEffect(() => {
    if (idx === prevActiveRef.current) return;
    prevActiveRef.current = idx;
    setActiveIndex(idx);

    if (containerRef.current && idx >= 0) {
      const activeEl = containerRef.current.children[idx] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [idx]);

  if (lyrics.length === 0) {
    return <div className={styles.empty}>暂无歌词</div>;
  }

  return (
    <div className={styles.lyricView} ref={containerRef}>
      {lyrics.map((line, index) => (
        <div
          key={`${line.time}-${index}`}
          className={`${styles.line} ${index === activeIndex ? styles.active : ''}`}
        >
          {line.text}
        </div>
      ))}
    </div>
  );
}
