/**
 * 歌手相关 API
 * 封装歌手详情、歌手歌曲、歌手专辑等接口
 */
import request from './index';
import type { ApiResponse, Artist, Song, Album } from '@/types';

/** 获取歌手详情 */
export function getArtistDetail(artistId: number) {
  return request.get<ApiResponse<Artist>>(`/artists/${artistId}`);
}

/** 获取歌手歌曲列表 */
export function getArtistSongs(artistId: number, limit = 30, offset = 0) {
  return request.get<ApiResponse<Song[]>>(`/artists/${artistId}/songs`, {
    params: { limit, offset },
  });
}

/** 获取歌手专辑列表 */
export function getArtistAlbums(artistId: number) {
  return request.get<ApiResponse<Album[]>>(`/artists/${artistId}/albums`);
}
