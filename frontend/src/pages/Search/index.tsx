/**
 * 搜索页
 * 支持关键词搜索歌曲/歌手/专辑，Tab 切换搜索类型
 */
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { search } from '@/api/search';
import SearchBox from '@/components/SearchBox';
import SongList from '@/components/SongList';
import ArtistCard from '@/components/ArtistCard';
import AlbumCard from '@/components/AlbumCard';
import { useSearchStore } from '@/store/searchStore';
import type { Song, Artist, Album } from '@/types';
import styles from './index.module.less';

/** 搜索类型 Tab 配置 */
const tabs = [
  { key: 'song', label: '歌曲' },
  { key: 'artist', label: '歌手' },
  { key: 'album', label: '专辑' },
];

export default function Search() {
  const [searchParams, setSearchParams] = useSearchParams();
  const keyword = searchParams.get('keyword') || '';
  const [activeTab, setActiveTab] = useState('song');
  const [results, setResults] = useState<Song[] | Artist[] | Album[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const { addHistory } = useSearchStore();

  /** 执行搜索 */
  useEffect(() => {
    if (!keyword) return;
    addHistory(keyword);
    setLoading(true);
    search(keyword, activeTab)
      .then((res) => {
        const data = res.data?.data;
        setResults(data?.list || []);
        setTotal(data?.total || 0);
      })
      .catch((err) => console.error('搜索失败:', err))
      .finally(() => setLoading(false));
  }, [keyword, activeTab]);

  /** 切换 Tab 时重新搜索 */
  const handleTabChange = (key: string) => {
    setActiveTab(key);
  };

  return (
    <div className={`${styles.search} page-fade-in`}>
      {/* 搜索框 */}
      <div className={styles.searchWrap}>
        <SearchBox />
      </div>

      {keyword && (
        <>
          {/* 搜索类型 Tab */}
          <div className={styles.tabs}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`${styles.tab} ${activeTab === tab.key ? styles.activeTab : ''}`}
                onClick={() => handleTabChange(tab.key)}
              >
                {tab.label}
              </button>
            ))}
            <span className={styles.total}>共找到 {total} 个结果</span>
          </div>

          {/* 搜索结果 */}
          {loading ? (
            <div className={styles.loading}>搜索中...</div>
          ) : (
            <div className={styles.results}>
              {activeTab === 'song' && (
                <SongList songs={results as Song[]} />
              )}
              {activeTab === 'artist' && (
                <div className={styles.artistGrid}>
                  {(results as Artist[]).map((artist) => (
                    <ArtistCard key={artist.id} artist={artist} />
                  ))}
                </div>
              )}
              {activeTab === 'album' && (
                <div className={styles.albumGrid}>
                  {(results as Album[]).map((album) => (
                    <AlbumCard key={album.id} album={album} />
                  ))}
                </div>
              )}
              {results.length === 0 && (
                <div className={styles.empty}>未找到相关结果</div>
              )}
            </div>
          )}
        </>
      )}

      {!keyword && (
        <div className={styles.placeholder}>
          输入关键词搜索歌曲、歌手、专辑
        </div>
      )}
    </div>
  );
}
