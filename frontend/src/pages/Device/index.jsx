import dayjs from 'dayjs';
import { Tag } from 'antd';

import DeviceDataTableModule from '@/modules/DeviceModule/DeviceDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { useEffect, useState } from 'react';
import { request } from '@/request';
import { generate as uniqueId } from 'shortid';

export default function Device() {
  const translate = useLanguage();

  const searchConfig = {
    displayLabels: ['ip'],
    searchFields: 'ip',
  };
  const entityDisplayLabels = ['number', 'lead.company'];
  const dataTableColumns = [
    {
      title: translate('ip4'),
      dataIndex: 'ip4',
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      render: (_, record) => {
        return <PingDevice key={uniqueId()} config={config} id={record._id} />;
      },
    },
    {
      title: translate('mac'),
      dataIndex: 'mac',
    },
    {
      title: translate('part'),
      dataIndex: ['part', 'name'],
    },
    {
      title: translate('manufacturer'),
      dataIndex: 'manufacturer',
    },
    {
      title: translate('model'),
      dataIndex: 'model',
    },
    {
      title: translate('serial'),
      dataIndex: 'serial',
    },
    {
      title: translate('sku'),
      dataIndex: 'sku',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
  ];

  const entity = 'device';
  const Labels = {
    PANEL_TITLE: translate('device'),
    DATATABLE_TITLE: translate('device_list'),
    ADD_NEW_ENTITY: translate('add_new_device'),
    ENTITY_NAME: translate('device'),
    CREATE_ENTITY: translate('save'),
    UPDATE_ENTITY: translate('update'),
  };

  const configPage = {
    entity,
    ...Labels,
  };
  const config = {
    ...configPage,
    dataTableColumns,
    searchConfig,
    entityDisplayLabels,
  };
  return <DeviceDataTableModule config={config} />;
}
export function PingDevice({ config, id }) {
  const [pingServer, setPingServer] = useState(null);

  const dispatcher = () => {
    let url = `${config.entity}/ping/${id}`;
    request.get({ entity: url }).then((response) => {
      if (response.result) {
        setPingServer(<Tag color="green">Is alive</Tag>);
      } else {
        setPingServer(<Tag color="red">Is dead</Tag>);
      }
    });
  };
  useEffect(() => {
    dispatcher();
  }, [id]);

  return <div>{pingServer}</div>;
}
