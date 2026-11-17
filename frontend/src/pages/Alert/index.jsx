
import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import AlertForm from '@/forms/AlertForm';
import { Tag } from 'antd';
import RecordToggle from '@/components/administration/RecordToggle';

export default function Alert() {
  const translate = useLanguage();
  const entity = 'device';
  const searchConfig = {
    displayLabels: ['ip4'],
    searchFields: 'ip4',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['ip4'];

  const dataTableColumns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
    },
    {
      title: translate('type'),
      dataIndex: 'type',
      render: (text) => {
        return translate(text);
      },
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      render: (text) => {
        if (typeof text !== 'boolean') return <Tag>{translate('status_unknown')}</Tag>;
        return text ? (
          <Tag color="green">{translate('is_alive')}</Tag>
        ) : (
          <Tag color="red">{translate('is_dead')}</Tag>
        );
      },
    },
    {
      title: translate('is_alter'),
      dataIndex: 'isAlert',
      key: 'hide',
      render: (_, record) => {
        return (
          <RecordToggle entity={entity} record={record} field="isAlert" />
        );
      },
    },
  ];

  const readColumns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('alert'),
    DATATABLE_TITLE: translate('alert_list'),
    ADD_NEW_ENTITY: translate('add_new_device_alert'),
    ENTITY_NAME: translate('alert'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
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
      createForm={<AlertForm />}
      updateForm={<AlertForm isUpdateForm={true} />}
      config={config}
    />
  );
}
