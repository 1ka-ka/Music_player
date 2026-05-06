/**
 * 空状态提示组件
 * 当列表为空或搜索无结果时显示友好的提示
 */
import { InboxOutlined } from '@ant-design/icons';
import styles from './index.module.less';

interface EmptyStateProps {
  /** 提示文字 */
  message?: string;
  /** 子标题 */
  description?: string;
}

export default function EmptyState({
  message = '暂无内容',
  description,
}: EmptyStateProps) {
  return (
    <div className={styles.empty}>
      <InboxOutlined className={styles.icon} />
      <div className={styles.message}>{message}</div>
      {description && <div className={styles.description}>{description}</div>}
    </div>
  );
}
