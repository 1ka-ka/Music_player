import { useEffect, useState, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { search } from '@/api/search';
import SearchBox from '@/components/SearchBox';
import SongList from '@/components/SongList';
import ArtistCard from '@/components/ArtistCard';
import AlbumCard from '@/components/AlbumCard';
import EmptyState from '@/components/EmptyState';
import { useSearchStore } from '@/store/searchStore';
import { Spin } from 'antd';
import type { Song, Artist, Album } from '@/types';
import styles from './index.module.less';

const tabs = [
  { key: 'song', label: '歌曲' },
  { key: 'artist', label: '歌手' },
  { key: 'album', label: '专辑' },
];

export default function Search() {
  const [searchParams] = useSearchParams();
  const keyword = searchParams.get('keyword') || '';
  const [activeTab, setActiveTab] = useState('song');
  const [results, setResults] = useState<Song[] | Artist[] | Album[]>([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const addHistory = useSearchStore((s) => s.addHistory);
  const versionRef = useRef(0);

  useEffect(() => {
    if (!keyword) return;
    addHistory(keyword);
  }, [keyword, addHistory]);

  useEffect(() => {
    if (!keyword) return;

    const version = ++versionRef.current;
    const controller = new AbortController();

    search(keyword, activeTab, undefined, undefined, controller.signal)
      .then((res) => {
        if (versionRef.current !== version) return;
        const data = res.data?.data;
        setResults(data?.list || []);
        setTotal(data?.total || 0);
        setLoading(false);
      })
      .catch((err) => {
        if (err.name === 'AbortError') return;
        if (versionRef.current !== version) return;
        setResults([]);
        setTotal(0);
        setLoading(false);
      });

    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLoading(true);

    return () => {
      controller.abort();
    };
  }, [keyword, activeTab]);

  return (
    <motion.div
      className={styles.search}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.2 }}
    >
      <div className={styles.searchWrap}>
        <SearchBox />
      </div>

      {keyword && (
        <>
          <div className={styles.tabs}>
            {tabs.map((tab) => (
              <button
                key={tab.key}
                className={`${styles.tab} ${activeTab === tab.key ? styles.activeTab : ''}`}
                onClick={() => setActiveTab(tab.key)}
              >
                {tab.label}
              </button>
            ))}
            <span className={styles.total}>共找到 {total} 个结果</span>
          </div>

          {loading ? (
            <div className={styles.loadingWrap}>
              <Spin size="large" />
            </div>
          ) : (
            <div className={styles.results}>
              {activeTab === 'song' && (
                results.length > 0
                  ? <SongList songs={results as Song[]} />
                  : <EmptyState message="未找到相关歌曲" description="试试其他关键词" />
              )}
              {activeTab === 'artist' && (
                results.length > 0 ? (
                  <div className={styles.artistGrid}>
                    {(results as Artist[]).map((artist) => (
                      <ArtistCard key={artist.id} artist={artist} />
                    ))}
                  </div>
                ) : (
                  <EmptyState message="未找到相关歌手" />
                )
              )}
              {activeTab === 'album' && (
                results.length > 0 ? (
                  <div className={styles.albumGrid}>
                    {(results as Album[]).map((album) => (
                      <AlbumCard key={album.id} album={album} />
                    ))}
                  </div>
                ) : (
                  <EmptyState message="未找到相关专辑" />
                )
              )}
            </div>
          )}
        </>
      )}

      {!keyword && (
        <EmptyState
          message="搜索音乐"
          description="输入关键词搜索歌曲、歌手、专辑"
        />
      )}
    </motion.div>
  );
}
