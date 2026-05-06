/**
 * 歌词解析工具
 * 将 LRC 格式歌词解析为时间戳+文本数组，供歌词组件使用
 */
import type { LyricLine } from '@/types';

/**
 * 解析 LRC 格式歌词
 * 输入格式如：[00:16.50]歌词内容
 * 输出为按时间排序的 LyricLine 数组
 */
export function parseLrc(lrcContent: string): LyricLine[] {
  const lines = lrcContent.split('\n');
  const result: LyricLine[] = [];

  // 正则匹配时间标签和歌词文本
  const timeRegex = /\[(\d{2}):(\d{2})\.(\d{2,3})\]/g;

  for (const line of lines) {
    const timeMatches = [...line.matchAll(timeRegex)];
    if (timeMatches.length === 0) continue;

    // 提取歌词文本（去掉所有时间标签后的内容）
    const text = line.replace(/\[\d{2}:\d{2}\.\d{2,3}\]/g, '').trim();
    if (!text) continue;

    // 一行可能有多个时间标签，每个都要生成一条记录
    for (const match of timeMatches) {
      const minutes = parseInt(match[1], 10);
      const seconds = parseInt(match[2], 10);
      const milliseconds = parseInt(match[3].padEnd(3, '0'), 10);
      const time = minutes * 60 + seconds + milliseconds / 1000;

      result.push({ time, text });
    }
  }

  // 按时间升序排列
  result.sort((a, b) => a.time - b.time);
  return result;
}

/**
 * 根据当前播放时间找到当前歌词行索引
 * 使用二分查找提高效率
 */
export function findCurrentLyricIndex(lyrics: LyricLine[], currentTime: number): number {
  if (lyrics.length === 0) return -1;

  let low = 0;
  let high = lyrics.length - 1;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    if (lyrics[mid].time <= currentTime) {
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return Math.max(0, high);
}
