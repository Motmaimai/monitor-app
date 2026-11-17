import { Button, Modal, Space, Typography } from 'antd';
import { HddOutlined } from '@ant-design/icons';
import NvrInfo from '@/components/NvrInfo';
import useLanguage from '@/locale/useLanguage';

export function NvrDetailModal({ server, onClose }) {
  const t = useLanguage();
  return <Modal open onCancel={onClose} width={1180} className="nvr-detail-modal" style={{ top: 24, maxWidth: 'calc(100vw - 24px)' }}
    footer={<Button onClick={onClose}>{t('close')}</Button>}
    title={<Space><HddOutlined /><span>{server.title || server.ip4} <Typography.Text type="secondary">· {server.ip4}</Typography.Text></span></Space>}>
    <NvrInfo key={server.ip4} ip4={server.ip4} />
  </Modal>;
}
