/**
 * 主布局组件
 * 左侧导航栏 + 右侧内容区 + 底部播放栏
 * 所有页面共享此布局
 */
import { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  CompassOutlined,
  SearchOutlined,
  MenuFoldOutlined,
  MenuUnfoldOutlined,
} from '@ant-design/icons';
import PlayerBar from '@/components/PlayerBar';
import PlayQueue from '@/components/PlayQueue';
import styles from './index.module.less';

/** 侧边栏导航项配置 */
const navItems = [
  { path: '/', label: '发现音乐', icon: <CompassOutlined /> },
  { path: '/search', label: '搜索', icon: <SearchOutlined /> },
];

export default function Layout() {
  const navigate = useNavigate();
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);

  return (
    <div className={styles.layout}>
      {/* 左侧导航栏 */}
      <aside className={`${styles.sidebar} ${collapsed ? styles.collapsed : ''}`}>
        <div className={styles.logo}>
          <span className={styles.logoIcon}>🎵</span>
          {!collapsed && <span className={styles.logoText}>CloudMusic</span>}
        </div>

        <nav className={styles.nav}>
          {navItems.map((item) => (
            <div
              key={item.path}
              className={`${styles.navItem} ${location.pathname === item.path ? styles.active : ''}`}
              onClick={() => navigate(item.path)}
            >
              <span className={styles.navIcon}>{item.icon}</span>
              {!collapsed && <span className={styles.navLabel}>{item.label}</span>}
            </div>
          ))}
        </nav>

        <div
          className={styles.collapseBtn}
          onClick={() => setCollapsed(!collapsed)}
        >
          {collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        </div>
      </aside>

      {/* 右侧内容区 - 根据侧边栏折叠状态调整 margin */}
      <main
        className={styles.content}
        style={{ marginLeft: collapsed ? 64 : 200 }}
      >
        <div className={styles.pageContainer}>
          <Outlet />
        </div>
      </main>

      {/* 底部播放栏 */}
      <PlayerBar />

      {/* 播放列表抽屉 */}
      <PlayQueue />
    </div>
  );
}
