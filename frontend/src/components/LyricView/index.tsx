/**
 * 歌词显示组件
 * 解析 LRC 歌词并逐行高亮滚动显示
 * 当前播放行高亮，自动滚动到可视区域
 */
import { useEffect, useRef, useState } from 'react';
import { parseLrc, findCurrentLyricIndex } from '@/utils/lyric';
import { usePlayerStore } from '@/store/playerStore';
import type { LyricLine } from '@/types';
import styles from './index.module.less';

interface LyricViewProps {
  /** LRC 格式歌词原文 */
  lrcContent: string;
}

export default function LyricView({ lrcContent }: LyricViewProps) {
  const { currentTime } = usePlayerStore();
  const [lyrics, setLyrics] = useState<LyricLine[]>([]);
  const [activeIndex, setActiveIndex] = useState(-1);
  const containerRef = useRef<HTMLDivElement>(null);

  /** 解析歌词 */
  useEffect(() => {
    if (lrcContent) {
      setLyrics(parseLrc(lrcContent));
    }
  }, [lrcContent]);

  /** 根据当前播放时间更新高亮行并自动滚动 */
  useEffect(() => {
    if (lyrics.length === 0) return;
    const idx = findCurrentLyricIndex(lyrics, currentTime);
    setActiveIndex(idx);

    // 自动滚动到当前行
    if (containerRef.current) {
      const activeEl = containerRef.current.children[idx] as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({
          behavior: 'smooth',
          block: 'center',
        });
      }
    }
  }, [currentTime, lyrics]);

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
