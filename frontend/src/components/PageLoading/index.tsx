/**
 * 页面加载骨架屏组件
 * 页面懒加载时显示的占位动画，提升用户体验
 */
import { Skeleton } from 'antd';
import styles from './index.module.less';

export default function PageLoading() {
  return (
    <div className={styles.pageLoading}>
      <Skeleton active paragraph={{ rows: 6 }} />
      <Skeleton active paragraph={{ rows: 4 }} style={{ marginTop: 32 }} />
    </div>
  );
}
