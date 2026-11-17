import { Descriptions, Tag } from 'antd';
import { useSelector } from 'react-redux';
import dayjs from 'dayjs';
import { useCrudContext } from '@/context/crud';
import { selectCurrentItem } from '@/redux/crud/selectors';
import useLanguage from '@/locale/useLanguage';

export default function ReadItem({ config }) {
  const { result: record } = useSelector(selectCurrentItem);
  const { state } = useCrudContext();
  const t = useLanguage();
  if (!state.isReadBoxOpen || !record) return null;
  if (config.renderRead) return config.renderRead(record);
  const items = (config.readColumns || []).map((column, index) => {
    const path = Array.isArray(column.dataIndex) ? column.dataIndex : String(column.dataIndex).split('.');
    const raw = path.reduce((value, key) => value?.[key], record);
    let value = raw == null || raw === '' ? '—' : raw;
    if (column.render) value = column.render(raw, record);
    else if (column.isDate && raw) value = dayjs(raw).format('DD/MM/YYYY');
    else if (typeof raw === 'boolean') value = <Tag color={raw ? 'success' : 'default'}>{t(raw ? 'yes' : 'no')}</Tag>;
    else if (typeof raw === 'object' && raw !== null) value = <pre>{JSON.stringify(raw, null, 2)}</pre>;
    return { key: column.key || path.join('.') || index, label: column.title, children: value };
  });
  return <Descriptions className="admin-record-details" size="small" bordered column={1} items={items} />;
}
