/**
 * 歌单相关 API
 * 封装歌单列表、歌单详情等接口
 */
import request from './index';
import type { ApiResponse, PaginatedResponse, Playlist } from '@/types';

/** 获取歌单列表（分页） */
export function getPlaylists(page = 1, pageSize = 20) {
  return request.get<PaginatedResponse<Playlist>>('/playlists', {
    params: { page, page_size: pageSize },
  });
}

/** 获取歌单详情（含歌曲列表） */
export function getPlaylistDetail(playlistId: number) {
  return request.get<ApiResponse<Playlist>>(`/playlists/${playlistId}`);
}
