/**
 * 搜索状态管理（Zustand）
 * 管理搜索关键词、搜索历史等状态
 */
import { create } from 'zustand';

const MAX_HISTORY = 20;

interface SearchState {
  /** 搜索历史列表 */
  searchHistory: string[];
  /** 添加搜索关键词到历史 */
  addHistory: (keyword: string) => void;
  /** 清空搜索历史 */
  clearHistory: () => void;
  /** 删除单条搜索历史 */
  removeHistory: (keyword: string) => void;
}

export const useSearchStore = create<SearchState>((set) => ({
  searchHistory: JSON.parse(localStorage.getItem('searchHistory') || '[]'),

  addHistory: (keyword) => {
    if (!keyword.trim()) return;
    set((state) => {
      // 去重后添加到最前面
      const filtered = state.searchHistory.filter((k) => k !== keyword);
      const newHistory = [keyword, ...filtered].slice(0, MAX_HISTORY);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
      return { searchHistory: newHistory };
    });
  },

  clearHistory: () => {
    localStorage.removeItem('searchHistory');
    set({ searchHistory: [] });
  },

  removeHistory: (keyword) => {
    set((state) => {
      const newHistory = state.searchHistory.filter((k) => k !== keyword);
      localStorage.setItem('searchHistory', JSON.stringify(newHistory));
      return { searchHistory: newHistory };
    });
  },
}));
