import {
  CloudServerOutlined,
  ThunderboltOutlined,
  ApartmentOutlined,
  VideoCameraOutlined,
  ClusterOutlined,
  DesktopOutlined,
} from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { DEVICE_TYPES } from './status';

const ICONS = {
  server: CloudServerOutlined,
  ups: ThunderboltOutlined,
  switch: ApartmentOutlined,
  nvr: VideoCameraOutlined,
  hub: ClusterOutlined,
  device: DesktopOutlined,
};

export const typeIcon = (type) => ICONS[type] || DesktopOutlined;

/** Icon thống nhất cho loại thiết bị; withLabel để hiện kèm tên loại */
export default function DeviceTypeIcon({ type, withLabel = false, style }) {
  const translate = useLanguage();
  const Icon = typeIcon(type);
  if (!withLabel) return <Icon style={style} aria-label={type} />;
  return (
    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
      <Icon style={style} />
      {translate(DEVICE_TYPES[type]?.label || type)}
    </span>
  );
}
