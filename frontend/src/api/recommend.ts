/**
 * 推荐相关 API
 * 封装首页推荐数据接口
 */
import request from './index';
import type { ApiResponse, Playlist, Song, Artist } from '@/types';

/** 获取推荐歌单 */
export function getRecommendPlaylists(limit = 8) {
  return request.get<ApiResponse<Playlist[]>>('/recommend/playlists', {
    params: { limit },
  });
}

/** 获取新歌速递 */
export function getNewSongs(limit = 12) {
  return request.get<ApiResponse<Song[]>>(`/recommend/new-songs`, {
    params: { limit },
  });
}

/** 获取推荐歌手 */
export function getRecommendArtists(limit = 6) {
  return request.get<ApiResponse<Artist[]>>('/recommend/artists', {
    params: { limit },
  });
}
