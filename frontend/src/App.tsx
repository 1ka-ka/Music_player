/**
 * 应用根组件
 * 配置 React Router 路由，所有页面共享 Layout 布局
 * 使用 React.lazy 实现页面级代码分割
 */
import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { ConfigProvider, App as AntApp } from 'antd';
import zhCN from 'antd/locale/zh_CN';
import Layout from '@/components/Layout';
import PageLoading from '@/components/PageLoading';

/** 懒加载页面组件，实现代码分割 */
const Discover = lazy(() => import('@/pages/Discover'));
const PlaylistDetail = lazy(() => import('@/pages/PlaylistDetail'));
const ArtistDetail = lazy(() => import('@/pages/ArtistDetail'));
const AlbumDetail = lazy(() => import('@/pages/AlbumDetail'));
const Search = lazy(() => import('@/pages/Search'));

/** Ant Design 深色主题配置 */
const theme = {
  token: {
    colorPrimary: '#ec4141',
    colorBgContainer: '#222240',
    colorBgElevated: '#2a2a4a',
    colorText: '#ffffff',
    colorTextSecondary: '#a0a0b8',
    colorBorder: '#2e2e50',
    borderRadius: 8,
  },
};

export default function App() {
  return (
    <ConfigProvider theme={theme} locale={zhCN}>
      <AntApp>
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Layout />}>
              <Route
                index
                element={
                  <Suspense fallback={<PageLoading />}>
                    <Discover />
                  </Suspense>
                }
              />
              <Route
                path="playlist/:id"
                element={
                  <Suspense fallback={<PageLoading />}>
                    <PlaylistDetail />
                  </Suspense>
                }
              />
              <Route
                path="artist/:id"
                element={
                  <Suspense fallback={<PageLoading />}>
                    <ArtistDetail />
                  </Suspense>
                }
              />
              <Route
                path="album/:id"
                element={
                  <Suspense fallback={<PageLoading />}>
                    <AlbumDetail />
                  </Suspense>
                }
              />
              <Route
                path="search"
                element={
                  <Suspense fallback={<PageLoading />}>
                    <Search />
                  </Suspense>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </AntApp>
    </ConfigProvider>
  );
}
