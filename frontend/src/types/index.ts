/**
 * TypeScript 类型定义
 * 定义前后端交互的数据结构，确保类型安全
 */

/** 歌曲类型 */
export interface Song {
  id: number;
  title: string;
  artistId: number;
  artistName: string;
  albumId?: number;
  albumName?: string;
  duration: number;
  fileUrl?: string;
  fileSize?: number;
  coverUrl?: string;
  isHot?: number;
  createdAt?: string;
}

/** 歌手类型 */
export interface Artist {
  id: number;
  name: string;
  avatarUrl?: string;
  description?: string;
  createdAt?: string;
}

/** 专辑类型 */
export interface Album {
  id: number;
  name: string;
  artistId: number;
  artistName?: string;
  coverUrl?: string;
  publishDate?: string;
  description?: string;
  songs?: Song[];
  createdAt?: string;
}

/** 歌单类型 */
export interface Playlist {
  id: number;
  name: string;
  coverUrl?: string;
  description?: string;
  creator?: string;
  playCount?: number;
  isRecommend?: number;
  songs?: Song[];
  createdAt?: string;
}

/** 歌词类型 */
export interface Lyric {
  id: number;
  songId: number;
  lrcContent: string;
  updatedAt?: string;
}

/** 歌词行类型（解析后） */
export interface LyricLine {
  time: number;
  text: string;
}

/** 播放模式 */
export type PlayMode = 'sequence' | 'random' | 'loop';

/** 统一 API 响应类型 */
export interface ApiResponse<T = unknown> {
  code: number;
  message: string;
  data: T;
}

/** 分页响应数据类型 */
export interface PaginatedData<T = unknown> {
  list: T[];
  total: number;
  page: number;
  pageSize: number;
}

/** 分页 API 响应类型 */
export type PaginatedResponse<T = unknown> = ApiResponse<PaginatedData<T>>;
