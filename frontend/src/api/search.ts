import request from './index';
import type { PaginatedResponse, Song, Artist, Album } from '@/types';

export function search(keyword: string, type = 'song', limit = 30, offset = 0, signal?: AbortSignal) {
  return request.get<PaginatedResponse<Song | Artist | Album>>('/search', {
    params: { keyword, type, limit, offset },
    signal,
  });
}
