import React, { useEffect, useState } from 'react';

import useLanguage from '@/locale/useLanguage';
import CrudModule from '@/modules/CrudModule/CrudModule';
import AlertForm from '@/forms/AlertForm';
import { Switch, Tag } from 'antd';
import { monitor } from '@/redux/monitor/actions';
import { useDispatch } from 'react-redux';
import { Area, Column } from '@ant-design/plots';
import { request } from '@/request';
import { formatDatetime } from '@/utils/helpers';
import { generate as uniqueId } from 'shortid';

export default function Alert() {
  const translate = useLanguage();
  const dispatch = useDispatch();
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
      title: translate('status'),
      key: 'hide',
      render: (_, record) => {
        return <PingDevice key={uniqueId()} config={config} id={record._id} />;
      },
    },
    {
      title: translate('type'),
      dataIndex: 'type',
      render: (text) => {
        return translate(text);
      },
    },
    {
      title: translate('response_time'),
      dataIndex: 'response_time',
      render: (_, record) => {
        return <PingChart ip4={record.ip4} />;
      },
    },
    {
      title: translate('is_alter'),
      dataIndex: 'isAlert',
      key: 'hide',
      render: (_, record) => {
        return (
          <Switch
            defaultChecked={record.isAlert}
            onChange={(checked) => {
              dispatch(monitor.update({ entity, id: record._id, jsonData: { isAlert: checked } }));
            }}
          />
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

function PingChart({ ip4 }) {
  const [chart, setChart] = useState([]);

  let url = `alert/list?ip4=${ip4}&items=100`;
  request.get({ entity: url }).then((response) => {
    setChart(
      response.result.map((v, i) => {
        return {
          date: formatDatetime(v.created),
          time: v.ping.time === 'unknown' ? null : v.ping.time,
        };
      })
    );
  });
  const config = {
    data: chart,
    xField: 'date',
    yField: 'time',
    height: 200,
    width: 800,
    title: {
      visible: true,
    },
  };

  return <Area {...config} />;
}

function PingDevice({ id }) {
  const translate = useLanguage();
  const [pingDevice, setPingDevice] = useState(null);

  const dispatcher = () => {
    let url = `device/ping/${id}`;
    request.get({ entity: url }).then((response) => {
      if (response.result) {
        setPingDevice(<Tag color="green">{translate('is_alive')}</Tag>);
      } else {
        setPingDevice(<Tag color="red">{translate('is_dead')}</Tag>);
      }
    });
  };
  useEffect(() => {
    dispatcher();
  }, [id]);

  return <div>{pingDevice}</div>;
}
