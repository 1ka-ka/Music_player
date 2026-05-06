/**
 * 应用根组件
 * 配置 React Router 路由，所有页面共享 Layout 布局
 */
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from '@/components/Layout';
import Discover from '@/pages/Discover';
import PlaylistDetail from '@/pages/PlaylistDetail';
import ArtistDetail from '@/pages/ArtistDetail';
import AlbumDetail from '@/pages/AlbumDetail';
import Search from '@/pages/Search';

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Discover />} />
          <Route path="playlist/:id" element={<PlaylistDetail />} />
          <Route path="artist/:id" element={<ArtistDetail />} />
          <Route path="album/:id" element={<AlbumDetail />} />
          <Route path="search" element={<Search />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
