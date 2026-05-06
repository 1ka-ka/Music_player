/**
 * 播放器状态管理（Zustand）
 * 管理当前播放歌曲、播放列表、播放模式、音量等全局状态
 * 是整个播放器功能的核心数据层
 */
import { create } from 'zustand';
import type { Song, PlayMode } from '@/types';

interface PlayerState {
  /** 当前播放的歌曲 */
  currentSong: Song | null;
  /** 当前播放列表 */
  playlist: Song[];
  /** 当前歌曲在播放列表中的索引 */
  currentIndex: number;
  /** 是否正在播放 */
  isPlaying: boolean;
  /** 音量（0-1） */
  volume: number;
  /** 播放模式：顺序/随机/单曲循环 */
  playMode: PlayMode;
  /** 当前播放时间（秒） */
  currentTime: number;
  /** 当前歌曲总时长（秒） */
  duration: number;
  /** 播放列表抽屉是否可见 */
  queueVisible: boolean;

  /** 播放指定歌曲，可同时设置播放列表 */
  play: (song: Song, list?: Song[]) => void;
  /** 暂停播放 */
  pause: () => void;
  /** 恢复播放 */
  resume: () => void;
  /** 播放下一首 */
  next: () => void;
  /** 播放上一首 */
  prev: () => void;
  /** 设置音量 */
  setVolume: (vol: number) => void;
  /** 切换播放模式 */
  setPlayMode: (mode: PlayMode) => void;
  /** 跳转到指定时间 */
  seekTo: (time: number) => void;
  /** 设置当前时间（由音频播放器回调更新） */
  setCurrentTime: (time: number) => void;
  /** 设置总时长 */
  setDuration: (dur: number) => void;
  /** 添加歌曲到播放列表 */
  addToPlaylist: (songs: Song[]) => void;
  /** 清空播放列表 */
  clearPlaylist: () => void;
  /** 从播放列表中移除歌曲 */
  removeFromPlaylist: (index: number) => void;
  /** 切换播放列表抽屉可见性 */
  toggleQueue: () => void;
}

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: null,
  playlist: [],
  currentIndex: -1,
  isPlaying: false,
  volume: 0.7,
  playMode: 'sequence',
  currentTime: 0,
  duration: 0,
  queueVisible: false,

  play: (song, list) => {
    const state = get();
    if (list && list.length > 0) {
      // 如果传入了新列表，替换当前播放列表
      const index = list.findIndex((s) => s.id === song.id);
      set({
        currentSong: song,
        playlist: list,
        currentIndex: index >= 0 ? index : 0,
        isPlaying: true,
        currentTime: 0,
      });
    } else {
      // 在当前列表中播放
      const index = state.playlist.findIndex((s) => s.id === song.id);
      if (index >= 0) {
        set({ currentSong: song, currentIndex: index, isPlaying: true, currentTime: 0 });
      } else {
        // 不在列表中，添加到列表末尾
        const newList = [...state.playlist, song];
        set({
          currentSong: song,
          playlist: newList,
          currentIndex: newList.length - 1,
          isPlaying: true,
          currentTime: 0,
        });
      }
    }
  },

  pause: () => set({ isPlaying: false }),
  resume: () => set({ isPlaying: true }),

  next: () => {
    const { playlist, currentIndex, playMode } = get();
    if (playlist.length === 0) return;

    let nextIndex: number;
    if (playMode === 'random') {
      nextIndex = Math.floor(Math.random() * playlist.length);
    } else {
      nextIndex = (currentIndex + 1) % playlist.length;
    }

    set({
      currentSong: playlist[nextIndex],
      currentIndex: nextIndex,
      isPlaying: true,
      currentTime: 0,
    });
  },

  prev: () => {
    const { playlist, currentIndex, playMode } = get();
    if (playlist.length === 0) return;

    let prevIndex: number;
    if (playMode === 'random') {
      prevIndex = Math.floor(Math.random() * playlist.length);
    } else {
      prevIndex = (currentIndex - 1 + playlist.length) % playlist.length;
    }

    set({
      currentSong: playlist[prevIndex],
      currentIndex: prevIndex,
      isPlaying: true,
      currentTime: 0,
    });
  },

  setVolume: (vol) => set({ volume: Math.max(0, Math.min(1, vol)) }),

  setPlayMode: (mode) => set({ playMode: mode }),

  seekTo: (time) => set({ currentTime: time }),

  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (dur) => set({ duration: dur }),

  addToPlaylist: (songs) => {
    const { playlist } = get();
    // 去重添加
    const existingIds = new Set(playlist.map((s) => s.id));
    const newSongs = songs.filter((s) => !existingIds.has(s.id));
    set({ playlist: [...playlist, ...newSongs] });
  },

  clearPlaylist: () => set({ playlist: [], currentSong: null, currentIndex: -1, isPlaying: false }),

  removeFromPlaylist: (index) => {
    const { playlist, currentIndex } = get();
    const newList = playlist.filter((_, i) => i !== index);
    let newIndex = currentIndex;
    if (index < currentIndex) {
      newIndex = currentIndex - 1;
    } else if (index === currentIndex) {
      newIndex = Math.min(currentIndex, newList.length - 1);
    }
    set({
      playlist: newList,
      currentIndex: newIndex,
      currentSong: newList[newIndex] || null,
    });
  },

  toggleQueue: () => set((state) => ({ queueVisible: !state.queueVisible })),
}));
