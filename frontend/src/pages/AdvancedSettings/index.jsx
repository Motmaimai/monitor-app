
import useLanguage from '@/locale/useLanguage';

import { Tag } from 'antd';
import CrudModule from '@/modules/CrudModule/CrudModule';
import AdvancedSettingsForm from '@/forms/AdvancedSettingsForm';

export default function AdvancedSettings() {
  const translate = useLanguage();
  const entity = 'setting';
  const searchConfig = {
    displayLabels: ['settingKey'],
    searchFields: 'settingKey',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['settingKey'];

  const readColumns = [
    {
      title: translate('Setting'),
      dataIndex: 'settingKey',
    },
    {
      title: translate('Value'),
      dataIndex: 'settingValue',
    },
    {
      title: translate('enabled'),
      dataIndex: 'enabled',
    },
    {
      title: translate('Core Setting'),
      dataIndex: 'isCoreSetting',
    },
  ];
  const dataTableColumns = [
    {
      title: translate('Setting'),
      dataIndex: 'settingKey',
    },
    {
      title: translate('Value'),
      dataIndex: 'settingValue',
      ellipsis: true,
      render: (text) => {
        return typeof text === 'object' && text !== null ? JSON.stringify(text) : String(text ?? '—');
      },
    },
    {
      title: translate('enabled'),
      dataIndex: 'enabled',
      key: 'enabled',
      render: (_, record) => {
        return (
          <Tag color={record.enabled ? 'success' : 'default'}>{translate(record.enabled ? 'yes' : 'no')}</Tag>
        );
      },
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('settings'),
    DATATABLE_TITLE: translate('settings_list'),
    ADD_NEW_ENTITY: translate('add_new_settings'),
    ENTITY_NAME: translate('setting'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
    RECORD_ENTITY: translate('record_payment'),
  };

  const configPage = {
    entity,
    delete: false,
    ...Labels,
  };
  const config = {
    ...configPage,
    readColumns,
    dataTableColumns,
    searchConfig,
    entityDisplayLabels,
  };
  return (
    <CrudModule
      createForm={<AdvancedSettingsForm />}
      updateForm={<AdvancedSettingsForm isUpdateForm={true} />}
      config={config}
    />
  );
}
