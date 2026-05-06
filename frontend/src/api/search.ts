/**
 * 搜索相关 API
 * 封装关键词搜索接口，支持搜索歌曲/歌手/专辑
 */
import request from './index';
import type { PaginatedResponse, Song, Artist, Album } from '@/types';

/** 搜索（type: song/artist/album） */
export function search(keyword: string, type = 'song', limit = 30, offset = 0) {
  return request.get<PaginatedResponse<Song | Artist | Album>>('/search', {
    params: { keyword, type, limit, offset },
  });
}
