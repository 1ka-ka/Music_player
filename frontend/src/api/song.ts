/**
 * 歌曲相关 API
 * 封装歌曲详情、音频流播放、歌词获取等接口
 */
import request from './index';
import type { ApiResponse, Song } from '@/types';

/** 获取歌曲详情 */
export function getSongDetail(songId: number) {
  return request.get<ApiResponse<Song>>(`/songs/${songId}`);
}

/** 获取歌曲歌词 */
export function getSongLyric(songId: number) {
  return request.get<ApiResponse>(`/songs/${songId}/lyric`);
}
