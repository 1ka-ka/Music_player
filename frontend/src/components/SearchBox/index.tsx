/**
 * 搜索框组件
 * 顶部搜索输入框，支持回车搜索和搜索历史展示
 */
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { SearchOutlined, CloseCircleOutlined } from '@ant-design/icons';
import { useSearchStore } from '@/store/searchStore';
import styles from './index.module.less';

interface SearchBoxProps {
  /** 搜索框占位文本 */
  placeholder?: string;
}

export default function SearchBox({ placeholder = '搜索歌曲、歌手、专辑' }: SearchBoxProps) {
  const [keyword, setKeyword] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const navigate = useNavigate();
  const { searchHistory, addHistory, clearHistory, removeHistory } = useSearchStore();
  const inputRef = useRef<HTMLInputElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  /** 执行搜索 */
  const handleSearch = (kw?: string) => {
    const searchKeyword = kw || keyword;
    if (!searchKeyword.trim()) return;
    addHistory(searchKeyword.trim());
    setShowHistory(false);
    navigate(`/search?keyword=${encodeURIComponent(searchKeyword.trim())}`);
  };

  /** 点击外部关闭搜索历史 */
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) {
        setShowHistory(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className={styles.searchBox} ref={wrapRef}>
      <div className={styles.inputWrap}>
        <SearchOutlined className={styles.searchIcon} />
        <input
          ref={inputRef}
          className={styles.input}
          type="text"
          value={keyword}
          onChange={(e) => setKeyword(e.target.value)}
          onFocus={() => setShowHistory(true)}
          onKeyDown={(e) => e.key === 'Enter' && handleSearch()}
          placeholder={placeholder}
        />
        {keyword && (
          <button
            className={styles.clearBtn}
            onClick={() => setKeyword('')}
          >
            <CloseCircleOutlined />
          </button>
        )}
      </div>

      {/* 搜索历史下拉 */}
      {showHistory && searchHistory.length > 0 && (
        <div className={styles.history}>
          <div className={styles.historyHeader}>
            <span>搜索历史</span>
            <button className={styles.clearHistory} onClick={clearHistory}>
              清空
            </button>
          </div>
          <div className={styles.historyList}>
            {searchHistory.map((kw) => (
              <div
                key={kw}
                className={styles.historyItem}
                onClick={() => {
                  setKeyword(kw);
                  handleSearch(kw);
                }}
              >
                <span className={styles.historyText}>{kw}</span>
                <button
                  className={styles.removeBtn}
                  onClick={(e) => {
                    e.stopPropagation();
                    removeHistory(kw);
                  }}
                >
                  <CloseCircleOutlined />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
