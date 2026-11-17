
import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import MapForm from '@/forms/MapForm';
import { Image, Switch } from 'antd';
import RecordToggle from '@/components/administration/RecordToggle';
import { BASE_URL } from '@/config/serverApiConfig';

export default function Map() {
  const translate = useLanguage();

  const entity = 'map';
  const searchConfig = {
    displayLabels: ['title'],
    searchFields: 'title',
    outputValue: '_id',
  };

  const entityDisplayLabels = ['title'];

  const dataTableColumns = [
    {
      title: translate('photo'),
      dataIndex: 'photo',
      render: (data) => {
        if (!data) return '—';
        return (
          <Image
            style={{ objectFit: 'cover', borderRadius: 4 }}
            width={80}
            height={56}
            src={`${BASE_URL}${data}`}
          />
        );
      },
    },
    {
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('key'),
      dataIndex: 'key',
    },
    {
      title: translate('is_mobile'),
      dataIndex: 'isMobile',
      key: 'hide',
      render: (_, record) => {
        return (
          <RecordToggle entity={entity} record={record} field="isMobile" />
        );
      },
    },
  ];

  const readColumns = [
    {
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('key'),
      dataIndex: 'key',
    },
    {
      title: translate('is_mobile'),
      dataIndex: 'isMobile',
      render: (text) => {
        return <Switch defaultChecked={text} disabled />;
      },
    },
  ];

  const Labels = {
    PANEL_TITLE: translate('map'),
    DATATABLE_TITLE: translate('map_list'),
    ADD_NEW_ENTITY: translate('add_new_map'),
    ENTITY_NAME: translate('map'),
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
      createForm={<MapForm />}
      updateForm={<MapForm isUpdateForm={true} />}
      withUpload={true}
      config={config}
    />
  );
}
