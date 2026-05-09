import { create } from 'zustand';
import type { Song, PlayMode } from '@/types';

const STORAGE_KEY = 'cloudmusic_player';

function loadPersistedState(): Partial<PlayerState> {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const data = JSON.parse(raw);
    return {
      volume: data.volume ?? 0.7,
      playMode: data.playMode ?? 'sequence',
      playlist: data.playlist ?? [],
      currentSong: data.currentSong ?? null,
      currentIndex: data.currentIndex ?? -1,
    };
  } catch {
    return {};
  }
}

function persistState(state: Partial<PlayerState>) {
  try {
    const data = {
      volume: state.volume,
      playMode: state.playMode,
      playlist: state.playlist,
      currentSong: state.currentSong,
      currentIndex: state.currentIndex,
    };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // localStorage may be unavailable in private browsing or quota exceeded
  }
}

interface PlayerState {
  currentSong: Song | null;
  playlist: Song[];
  currentIndex: number;
  isPlaying: boolean;
  volume: number;
  playMode: PlayMode;
  currentTime: number;
  duration: number;
  queueVisible: boolean;

  play: (song: Song, list?: Song[]) => void;
  pause: () => void;
  resume: () => void;
  next: () => void;
  prev: () => void;
  setVolume: (vol: number) => void;
  setPlayMode: (mode: PlayMode) => void;
  seekTo: (time: number) => void;
  setCurrentTime: (time: number) => void;
  setDuration: (dur: number) => void;
  addToPlaylist: (songs: Song[]) => void;
  clearPlaylist: () => void;
  removeFromPlaylist: (index: number) => void;
  toggleQueue: () => void;
}

const persisted = loadPersistedState();

export const usePlayerStore = create<PlayerState>((set, get) => ({
  currentSong: persisted.currentSong ?? null,
  playlist: persisted.playlist ?? [],
  currentIndex: persisted.currentIndex ?? -1,
  isPlaying: false,
  volume: persisted.volume ?? 0.7,
  playMode: persisted.playMode ?? 'sequence',
  currentTime: 0,
  duration: 0,
  queueVisible: false,

  play: (song, list) => {
    const state = get();
    let newState: Partial<PlayerState>;
    if (list && list.length > 0) {
      const index = list.findIndex((s) => s.id === song.id);
      newState = {
        currentSong: song,
        playlist: list,
        currentIndex: index >= 0 ? index : 0,
        isPlaying: true,
        currentTime: 0,
      };
    } else {
      const index = state.playlist.findIndex((s) => s.id === song.id);
      if (index >= 0) {
        newState = { currentSong: song, currentIndex: index, isPlaying: true, currentTime: 0 };
      } else {
        const newList = [...state.playlist, song];
        newState = {
          currentSong: song,
          playlist: newList,
          currentIndex: newList.length - 1,
          isPlaying: true,
          currentTime: 0,
        };
      }
    }
    set(newState);
    persistState({ ...get(), ...newState });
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

    const newState = {
      currentSong: playlist[nextIndex],
      currentIndex: nextIndex,
      isPlaying: true,
      currentTime: 0,
    };
    set(newState);
    persistState({ ...get(), ...newState });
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

    const newState = {
      currentSong: playlist[prevIndex],
      currentIndex: prevIndex,
      isPlaying: true,
      currentTime: 0,
    };
    set(newState);
    persistState({ ...get(), ...newState });
  },

  setVolume: (vol) => {
    const clamped = Math.max(0, Math.min(1, vol));
    set({ volume: clamped });
    persistState({ ...get(), volume: clamped });
  },

  setPlayMode: (mode) => {
    set({ playMode: mode });
    persistState({ ...get(), playMode: mode });
  },

  seekTo: (time) => set({ currentTime: time }),

  setCurrentTime: (time) => set({ currentTime: time }),
  setDuration: (dur) => set({ duration: dur }),

  addToPlaylist: (songs) => {
    const { playlist } = get();
    const existingIds = new Set(playlist.map((s) => s.id));
    const newSongs = songs.filter((s) => !existingIds.has(s.id));
    const newList = [...playlist, ...newSongs];
    set({ playlist: newList });
    persistState({ ...get(), playlist: newList });
  },

  clearPlaylist: () => {
    const newState = { playlist: [], currentSong: null, currentIndex: -1, isPlaying: false };
    set(newState);
    persistState({ ...get(), ...newState });
  },

  removeFromPlaylist: (index) => {
    const { playlist, currentIndex } = get();
    const newList = playlist.filter((_, i) => i !== index);
    let newIndex = currentIndex;
    if (index < currentIndex) {
      newIndex = currentIndex - 1;
    } else if (index === currentIndex) {
      newIndex = Math.min(currentIndex, newList.length - 1);
    }
    const newState = {
      playlist: newList,
      currentIndex: newIndex,
      currentSong: newList[newIndex] || null,
    };
    set(newState);
    persistState({ ...get(), ...newState });
  },

  toggleQueue: () => set((state) => ({ queueVisible: !state.queueVisible })),
}));
