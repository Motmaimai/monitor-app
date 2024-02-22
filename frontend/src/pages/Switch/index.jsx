import dayjs from 'dayjs';

import SwitchDataTableModule from '@/modules/SwitchModule/SwitchDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { useEffect, useState } from 'react';
import { generate as uniqueId } from 'shortid';
import { request } from '@/request';
import { Tag } from 'antd';

export default function Switch() {
  const translate = useLanguage();

  const searchConfig = {
    displayLabels: ['ip4'],
    searchFields: 'ip4',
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
        console.log('record : ', record);
        return <PingSwitch key={uniqueId()} config={config} id={record._id} />;
      },
    },
    {
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
  ];

  const entity = 'switch';
  const Labels = {
    PANEL_TITLE: translate('switch'),
    DATATABLE_TITLE: translate('switch_list'),
    ADD_NEW_ENTITY: translate('add_new_switch'),
    ENTITY_NAME: translate('switch'),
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
  return <SwitchDataTableModule config={config} />;
}

export function PingSwitch({ config, id }) {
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
