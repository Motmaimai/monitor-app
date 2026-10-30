import { Button, Empty, Result, Skeleton } from 'antd';
import { ReloadOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';

export function EmptyState({ description, children }) {
  const translate = useLanguage();
  return (
    <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={description || translate('no_data')}>
      {children}
    </Empty>
  );
}

export function LoadingState({ rows = 4 }) {
  return <Skeleton active paragraph={{ rows }} />;
}

export function ErrorState({ message, onRetry }) {
  const translate = useLanguage();
  return (
    <Result
      status="warning"
      title={translate('load_failed')}
      subTitle={message}
      extra={
        onRetry && (
          <Button icon={<ReloadOutlined />} onClick={onRetry}>
            {translate('retry')}
          </Button>
        )
      }
    />
  );
}

/** Bọc nội dung theo 3 trạng thái tải dữ liệu */
export function DataState({ loading, error, empty, onRetry, emptyText, children }) {
  if (loading) return <LoadingState />;
  if (error) return <ErrorState message={error} onRetry={onRetry} />;
  if (empty) return <EmptyState description={emptyText} />;
  return children;
}
