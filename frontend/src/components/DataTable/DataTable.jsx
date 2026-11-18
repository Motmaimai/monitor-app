import { useEffect, useState } from 'react';
import { Button, Checkbox, Dropdown, Popover, Space, Table, Typography, Alert } from 'antd';
import { EyeOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, LockOutlined, PlusOutlined, ReloadOutlined, SettingOutlined } from '@ant-design/icons';
import { useSelector, useDispatch } from 'react-redux';
import { useLocation } from 'react-router-dom';
import { crud } from '@/redux/crud/actions';
import { selectListItems } from '@/redux/crud/selectors';
import { selectCurrentAdmin } from '@/redux/auth/selectors';
import { useCrudContext } from '@/context/crud';
import { matchNav } from '@/apps/navigation';
import useLanguage from '@/locale/useLanguage';
import PageHeader from '@/components/infra/PageHeader';
import SearchItem from '@/components/SearchItem';
import { columnKey, loadHidden, listOptions, roleActions } from '@/components/administration/tableHelpers';

export default function DataTable({ config, extra = [], password = false }) {
  const { entity, dataTableColumns, DATATABLE_TITLE } = config;
  const t = useLanguage();
  const dispatch = useDispatch();
  const { crudContextAction: actions } = useCrudContext();
  const { result, isLoading, isSuccess } = useSelector(selectListItems);
  const admin = useSelector(selectCurrentAdmin);
  const allowed = roleActions(admin?.role);
  const { pathname } = useLocation();
  const Icon = matchNav(pathname)?.icon;
  const [requested, setRequested] = useState(false);
  const [hidden, setHidden] = useState(() => loadHidden(entity));
  const pagination = result?.pagination || {};
  const rows = result?.items || [];
  useEffect(() => { setRequested(true); dispatch(crud.list({ entity, options: { page: 1, items: 20 } })); }, [entity, dispatch]);
  const refresh = () => dispatch(crud.list({ entity, options: listOptions(pagination) }));
  const select = (key, record) => {
    if (key === 'delete') { dispatch(crud.currentAction({ actionType: 'delete', data: record })); actions.modal.open(); return; }
    dispatch(crud.currentItem({ data: record }));
    actions.collapsedBox.open(); actions.panel.open();
    if (key === 'read') actions.readBox.open();
    else {
      dispatch(crud.currentAction({ actionType: 'update', data: record }));
      if (key === 'updatePassword') actions.advancedBox.open(); else actions.editBox.open();
    }
  };
  const menuItems = (record) => [
    { key: 'read', label: t('show'), icon: <EyeOutlined /> },
    ...(allowed.edit && config.edit !== false ? [{ key: 'edit', label: t('edit'), icon: <EditOutlined /> }] : []),
    ...((password || extra.some((item) => item.key === 'updatePassword')) && allowed.password ? [{ key: 'updatePassword', label: t('Update Password'), icon: <LockOutlined /> }] : []),
    ...(allowed.delete && config.delete !== false ? [{ type: 'divider' }, { key: 'delete', label: t('delete'), danger: true, disabled: record.isCoreSetting, icon: <DeleteOutlined /> }] : []),
  ];
  const columns = dataTableColumns.map((column, index) => ({ ...column, key: columnKey(column, index) }));
  const visible = columns.filter((column, index) => index === 0 || !hidden.includes(column.key));
  const changeColumns = (keys) => {
    const next = columns.filter((column, index) => index > 0 && !keys.includes(column.key)).map((column) => column.key);
    setHidden(next);
    try { localStorage.setItem(`admin-columns-${entity}`, JSON.stringify(next)); } catch { /* Storage can be unavailable. */ }
  };
  return <>
    <PageHeader title={DATATABLE_TITLE} subtitle={t('admin_workspace_caption')} icon={Icon ? <Icon /> : null}
      extra={allowed.create && config.create !== false ? <Button type="primary" icon={<PlusOutlined />} onClick={() => { actions.collapsedBox.close(); actions.panel.open(); }}>{config.ADD_NEW_ENTITY}</Button> : null} />
    <div className="admin-workspace">
      <div className="admin-table-toolbar"><div className="admin-lookup"><SearchItem config={config} /></div>
        <Space wrap><Typography.Text type="secondary" className="admin-list-meta">{t('total')}: {isSuccess ? pagination.total || 0 : '—'}</Typography.Text>
          <Popover trigger="click" title={t('admin_visible_columns')} content={<Checkbox.Group value={visible.map((column) => column.key)} onChange={changeColumns}><div className="admin-column-options">{columns.map((column, index) => <Checkbox key={column.key} value={column.key} disabled={index === 0}>{column.title}</Checkbox>)}</div></Checkbox.Group>}>
            <Button icon={<SettingOutlined />}>{t('admin_columns')}</Button>
          </Popover>
          <Button icon={<ReloadOutlined />} onClick={refresh} loading={isLoading}>{t('refresh')}</Button>
        </Space></div>
      {requested && !isLoading && !isSuccess && <Alert showIcon type="warning" message={t('load_failed')} action={<Button size="small" onClick={refresh}>{t('retry')}</Button>} style={{ marginBottom: 12 }} />}
      <Table size="small" rowKey="_id" loading={isLoading} columns={[...visible, {
        key: 'action', title: '', width: 48, fixed: 'right', align: 'center', render: (_, record) => <Dropdown trigger={['click']} menu={{ items: menuItems(record), onClick: ({ key }) => select(key, record) }}>
          <Button type="text" size="small" icon={<EllipsisOutlined />} aria-label={`${t('action')}: ${record[config.entityDisplayLabels[0]] || ''}`} />
        </Dropdown>,
      }]} dataSource={rows} scroll={{ x: columns.length > 3 ? 900 : 480 }}
        pagination={{ ...pagination, current: pagination.current || 1, pageSize: pagination.pageSize || 20, showSizeChanger: true, pageSizeOptions: [10, 20, 50, 100], showTotal: (total) => `${t('total')}: ${total}` }}
        locale={{ emptyText: t('no_data') }} onChange={(next) => dispatch(crud.list({ entity, options: listOptions(next) }))} />
    </div>
  </>;
}
