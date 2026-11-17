import { useState } from 'react';
import { Select, Empty } from 'antd';
import { SearchOutlined } from '@ant-design/icons';
import { useDispatch } from 'react-redux';
import { crud } from '@/redux/crud/actions';
import { useCrudContext } from '@/context/crud';
import useLanguage from '@/locale/useLanguage';
import useInfraResource from '@/components/infra/useInfraResource';
import { useDebouncedValue } from '@/modules/DatabaseModule/useDatabaseResource';

export default function SearchItem({ config }) {
  const t = useLanguage();
  const dispatch = useDispatch();
  const { crudContextAction: actions } = useCrudContext();
  const [search, setSearch] = useState('');
  const q = useDebouncedValue(search.trim());
  const { displayLabels, searchFields, outputValue = '_id' } = config.searchConfig;
  const params = new URLSearchParams({ q, fields: searchFields });
  const resource = useInfraResource(`${config.entity}/search?${params}`, { enabled: Boolean(q) });
  const rows = q && Array.isArray(resource.data) ? resource.data : [];
  return <Select showSearch allowClear value={undefined} searchValue={search} filterOption={false}
    placeholder={t('admin_search_record')} aria-label={t('search')} suffixIcon={<SearchOutlined />}
    loading={Boolean(q) && resource.loading} style={{ width: '100%' }} onSearch={setSearch} onClear={() => setSearch('')}
    notFoundContent={q && resource.loading ? t('loading') : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('no_data')} />}
    options={rows.map((row) => ({ value: row[outputValue], label: displayLabels.map((field) => row[field]).filter(Boolean).join(' ') }))}
    onSelect={(value) => {
      const record = rows.find((row) => row[outputValue] === value);
      if (!record) return;
      dispatch(crud.currentItem({ data: record })); actions.collapsedBox.open(); actions.readBox.open(); actions.panel.open(); setSearch('');
    }} />;
}
