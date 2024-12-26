import dayjs from 'dayjs';

import UpsDataTableModule from '@/modules/UpsModule/UpsDataTableModule';
import useLanguage from '@/locale/useLanguage';
import { useEffect, useState } from 'react';
import { request } from '@/request';
import { generate as uniqueId } from 'shortid';
import { Switch, Tag } from 'antd';
import { useDispatch } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { DeleteOutlined, EditOutlined, FilePdfOutlined } from '@ant-design/icons';

export default function Ups() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const searchConfig = {
    displayLabels: ['ip4'],
    searchFields: 'ip4',
  };
  const entityDisplayLabels = ['ip4'];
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
      title: translate('mac'),
      dataIndex: 'mac',
    },
    {
      title: translate('is_report'),
      dataIndex: 'isReport',
      key: 'hide',
      render: (_, record) => {
        return (
          <Switch
            defaultChecked={record.isReport}
            onChange={(checked) => {
              dispatch(monitor.update({ entity, id: record._id, jsonData: { isReport: checked } }));
            }}
          />
        );
      },
    },
    {
      title: translate('status'),
      key: 'hide',
      render: (_, record) => {
        return <PingUps key={uniqueId()} config={config} id={record._id} />;
      },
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

  const extra = [
    {
      label: translate('edit'),
      key: 'edit',
      icon: <EditOutlined />,
    },
    {
      label: translate('monitor'),
      key: 'monitor',
      icon: <FilePdfOutlined />,
    },
    {
      type: 'divider',
    },
    {
      label: translate('delete'),
      key: 'delete',
      icon: <DeleteOutlined />,
    },
  ];

  return <UpsDataTableModule config={config} extra={extra} />;
}

export function PingUps({ config, id }) {
  const translate = useLanguage();
  const [pingServer, setPingServer] = useState(null);

  const dispatcher = () => {
    let url = `${config.entity}/ping/${id}`;
    request.get({ entity: url }).then((response) => {
      if (response.result) {
        setPingServer(<Tag color="green">{translate('is_alive')}</Tag>);
      } else {
        setPingServer(<Tag color="red">{translate('is_dead')}</Tag>);
      }
    });
  };
  useEffect(() => {
    dispatcher();
  }, [id]);

  return <div>{pingServer}</div>;
}
