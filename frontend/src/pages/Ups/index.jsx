import dayjs from 'dayjs';

import UpsDataTableModule from '@/modules/UpsModule/UpsDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { EditOutlined } from '@ant-design/icons';
import { useEffect, useState } from 'react';
import { request } from '@/request';
import { generate as uniqueId } from 'shortid';
import { Tag } from 'antd';

export default function Ups() {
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
      title: translate('title'),
      dataIndex: 'title',
    },
    {
      title: translate('status'),
      key: 'hide',
      render: (_, record) => {
        return <PingUps key={uniqueId()} config={config} id={record._id} />;
      },
    },
    {
      title: translate('part'),
      dataIndex: ['part', 'name'],
    },
    {
      title: translate('location'),
      dataIndex: 'location',
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      render: (date) => dayjs(date).format('DD/MM/YYYY'),
    },
  ];

  const entity = 'ups';
  const Labels = {
    PANEL_TITLE: translate('ups'),
    DATATABLE_TITLE: translate('ups_list'),
    ADD_NEW_ENTITY: translate('add_new_ups'),
    ENTITY_NAME: translate('ups'),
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
  const extra = [];
  return <UpsDataTableModule config={config} extra={extra} />;
}

export function PingUps({ config, id }) {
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
