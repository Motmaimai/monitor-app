import React, { useCallback, useEffect, useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { selectListItems } from '@/redux/monitor/selectors';
import { monitor } from '@/redux/monitor/actions';
import { Table, Tag } from 'antd';
import { request } from '@/request';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import useLanguage from '@/locale/useLanguage';
const { Column, ColumnGroup } = Table;

export default function ServerCheckSheet({ config, extra = [] }) {
  const translate = useLanguage();
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items } = listResult;

  const [dataSource, setDataSource] = useState(null);

  const dispatch = useDispatch();
  const columns = [
    {
      title: translate('no'),
      dataIndex: 'no',
      key: 'no',
      width: 50,
    },
    {
      title: translate('server'),
      dataIndex: 'ip4',
      key: 'ip4',
      width: 100,
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (_, record) => {
        return <PingServer id={record._id} />;
      },
    },
    {
      title: translate('cpu_percent'),
      dataIndex: 'cpu_percent',
      key: 'cpu_percent',
      width: 100,
      render: (_, record) => {
        return <CpuServer ip4={record.ip4} />;
      },
    },
    {
      title: translate('ram_percent'),
      dataIndex: 'ram_percent',
      key: 'ram_percent',
      width: 100,
      render: (_, record) => {
        return <MemoryServer ip4={record.ip4} />;
      },
    },
    {
      title: translate('disk_c'),
      children: [
        {
          title: translate('capacity'),
          dataIndex: 'capacity_c',
          key: 'capacity_c',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="capacity_c" />;
          },
        },
        {
          title: translate('usage'),
          dataIndex: 'usage_c',
          key: 'usage_c',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="usage_c" />;
          },
        },
        {
          title: translate('free'),
          dataIndex: 'free_c',
          key: 'free_c',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="free_c" />;
          },
        },
        {
          title: translate('rate_usage'),
          dataIndex: 'rate_usage_c',
          key: 'rate_usage_c',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="rate_usage_c" />;
          },
        },
      ],
    },
    {
      title: translate('disk_d'),
      children: [
        {
          title: translate('capacity'),
          dataIndex: 'capacity_d',
          key: 'capacity_d',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="capacity_d" />;
          },
        },
        {
          title: translate('usage'),
          dataIndex: 'usage_d',
          key: 'usage_d',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="usage_d" />;
          },
        },
        {
          title: translate('free'),
          dataIndex: 'free_d',
          key: 'free_d',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="free_d" />;
          },
        },
        {
          title: translate('rate_usage'),
          dataIndex: 'rate_usage_d',
          key: 'rate_usage_d',
          width: 100,
          render: (_, record) => {
            return <DiskCServer ip4={record.ip4} type="rate_usage_d" />;
          },
        },
      ],
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      width: 100,
      render: (text) => {
        return formatDatetime(text);
      },
    },
  ];

  const handelDataTableLoad = useCallback((pagination) => {
    let entity = 'server';
    const options = { page: pagination.current || 1, items: pagination.pageSize || 10 };
    dispatch(monitor.list({ entity, options }));
  }, []);

  const dispatcher = () => {
    let entity = 'server';
    dispatch(monitor.list({ entity }));
  };

  useEffect(() => {
    const controller = new AbortController();
    dispatcher();
    return () => {
      controller.abort();
    };
  }, []);

  useEffect(() => {
    items.map((value, index) => {
      value.no = index + 1;
      return value;
    });
    setDataSource(items);
  }, [items]);

  return (
    <Table
      onChange={handelDataTableLoad}
      dataSource={dataSource}
      loading={listIsLoading}
      bordered={true}
      columns={columns}
    ></Table>
  );
}
export function PingServer({ id }) {
  const [pingServer, setPingServer] = useState(null);

  useEffect(() => {
    let entity = 'server';
    let url = `${entity}/ping/${id}`;
    request.get({ entity: url }).then((response) => {
      if (response.result) {
        setPingServer(<Tag color="green">OK</Tag>);
      } else {
        setPingServer(<Tag color="red">NG</Tag>);
      }
    });
  }, [id]);

  return <div>{pingServer}</div>;
}

export function CpuServer({ ip4 }) {
  const [pingServer, setPingServer] = useState(null);

  useEffect(() => {
    let entity = 'server-process';
    let url = `${entity}/findIp/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setPingServer(response.result?.cpu);
    });
  }, [ip4]);

  return <div>{pingServer}</div>;
}

export function MemoryServer({ ip4 }) {
  const [pingServer, setPingServer] = useState(null);

  useEffect(() => {
    let entity = 'server-process';
    let url = `${entity}/findIp/${ip4}`;
    request.get({ entity: url }).then((response) => {
      setPingServer(response.result?.memory);
    });
  }, [ip4]);

  return <div>{pingServer}</div>;
}

export function DiskCServer({ ip4, type }) {
  const [pingServer, setPingServer] = useState(null);

  useEffect(() => {
    let entity = 'server-process';
    let url = `${entity}/findIp/${ip4}`;
    request.get({ entity: url }).then((response) => {
      switch (type) {
        case 'capacity_c':
          setPingServer(formatSizeUnits(response.result?.disk?.[0]._blocks));
          break;
        case 'usage_c':
          setPingServer(formatSizeUnits(response.result?.disk?.[0]._used));
          break;
        case 'free_c':
          setPingServer(formatSizeUnits(response.result?.disk?.[0]._available));
          break;
        case 'rate_usage_c':
          setPingServer(response.result?.disk?.[1]._capacity);
          break;
        case 'capacity_d':
          setPingServer(formatSizeUnits(response.result?.disk?.[1]._blocks));
          break;
        case 'usage_d':
          setPingServer(formatSizeUnits(response.result?.disk?.[1]._used));
          break;
        case 'free_d':
          setPingServer(formatSizeUnits(response.result?.disk?.[1]._available));
          break;
        case 'rate_usage_d':
          setPingServer(response.result?.disk?.[1]._capacity);
          break;
      }
    });
  }, [ip4]);

  return <div>{pingServer}</div>;
}
