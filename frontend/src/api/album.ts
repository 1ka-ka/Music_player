/**
 * 专辑相关 API
 * 封装专辑详情接口
 */
import request from './index';
import type { ApiResponse, Album } from '@/types';

/** 获取专辑详情（含歌曲列表） */
export function getAlbumDetail(albumId: number) {
  return request.get<ApiResponse<Album>>(`/albums/${albumId}`);
}
