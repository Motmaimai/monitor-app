import { useEffect, useState } from 'react';
import { Modal, Tag } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { formatDate, formatDatetime, formatGB, formatPercent, formatSizeUnits, formatTime } from '@/utils/helpers';
import './style.css';
import ChartColumn from '@/modules/ChartModule/Column';
import ChartLine from '@/modules/ChartModule/Line';
import { ProTable } from '@ant-design/pro-components';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import { isArray } from '@ant-design/plots/es/core/utils';
import { selectHistoryItems } from '@/redux/monitor/selectors';

export default function ServerProcessModal({serverIp}) {
  const translate = useLanguage();
  const dispatch = useDispatch();

  const entity = 'server-process';
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectHistoryItems);
  const { pagination, items: dataSource } = listResult;
  const [options, setOptions] = useState();
  const [chartData, setChartData] = useState([]);
  const [chartLineData, setChartLineData] = useState([]);

  const [disks, setDisks] = useState([]);
  const [columns, setColumns] = useState([]);

  const { state, monitorContextAction } = useMonitorContext();

  const { serverProcessModal } = state;
  const { modalServerProcess } = monitorContextAction;

  const defaultColumns = [
  {
    title: translate('date'),
    dataIndex: 'created',
    key: 'date',
    render: (text) => formatDate(text),
  },
  {
    title: translate('time'),
    dataIndex: 'created',
    key: 'time',
    render: (text) => formatTime(text),
  },
  {
    title: 'CPU',
    align: 'center',
    children: [
      {
        title: `${translate('capacity')} (Core/Socket)`,
        key: 'cpu_capacity',
        align: 'center',
        width: 130,
        render: (_, record) => `${record.cpu?.cores ?? '-'}/${record.cpu?.sockets ?? '-'}`,
      },
      {
        title: `${translate('usage')} (%)`,
        key: 'cpu_usage',
        dataIndex: ['cpu', 'currentLoad'],
        align: 'center',
        width: 100,
        render: (text) => formatPercent(text),
      },
    ],
  },
  {
    title: 'RAM',
    align: 'center',
    children: [
      {
        title: `${translate('capacity')} (Gb)`,
        key: 'memory_capacity',
        dataIndex: ['memory', 'total'],
        align: 'center',
        width: 110,
        render: (text) => formatGB(text),
      },
      {
        title: `${translate('usage')} (%)`,
        key: 'memory_usage',
        dataIndex: 'memory',
        align: 'center',
        width: 100,
        render: (memory) =>
          memory?.total ? formatPercent((memory.usage / memory.total) * 100) : '-',
      },
    ],
  },
];

  const mappingChar = (data) => {
    let array = [];
    let arrayDisk = [];
    data.forEach((element, index) => {
      array.push(
        {
          name: 'cpu',
          date: formatDatetime(element.created),
          value: parseInt(element.cpu?.currentLoad),
        },
        {
          name: 'memory',
          date: formatDatetime(element.created),
          value: parseInt((element.memory?.usage / element.memory?.total) * 100),
        }
      );

      if (isArray(element.disk)) {
        element.disk.forEach((disk, i) => {
          if (disk?._filesystem === 'Local Fixed Disk') {
            if (!arrayDisk[i]) arrayDisk[i] = [];

            arrayDisk[i].push({
              date: formatDatetime(element.created),
              value: parseInt(disk._capacity?.replace('%', '')),
            });
          }
        });
      }
     
    });
    setChartLineData(arrayDisk);
    setChartData(array);
  };

  const handelDataTableLoad = (pagination) => {
    const option = {
      ...options,
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      ip4: serverIp,
    };
    setOptions(option);
  };

  useEffect(() => {
    if(serverIp){
        const option = {
        page: pagination.current || 1,
        items: pagination.pageSize || 10,
        ip4: serverIp,
        };
        setOptions(option);
    }
  }, [serverIp]);

  useEffect(() => {
    let disks = [];

    dataSource.forEach((x) => {
      let a = 0;
      let b = 0;
      x.disk?.forEach((o) => {
        if (o._filesystem === 'Local Fixed Disk') {
          a = a + 1;
        }
      });
      if (a > b) {
        b = a;
        disks = x.disk;
      }
    });

    let array = [];
    disks.forEach((o, index) => {
      if (o._filesystem == 'Local Fixed Disk') {
        array.push({
          title: translate(o._mounted?.toLowerCase().replace(':', '') ?? `disk_${index + 1}`),
          children: [
            {
              title: translate('capacity'),
              dataIndex: ['disk', `${index}`, '_blocks'],
              key: ['disk', `${index}`, '_blocks'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('usage'),
              dataIndex: ['disk', `${index}`, '_used'],
              key: ['disk', `${index}`, '_used'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('free'),
              dataIndex: ['disk', `${index}`, '_available'],
              key: ['disk', `${index}`, '_available'],
              width: 100,
              render: (text) => {
                return formatSizeUnits(text);
              },
            },
            {
              title: translate('rate_usage'),
              dataIndex: ['disk', `${index}`, '_capacity'],
              key: ['disk', `${index}`, '_capacity'],
              width: 100,
            },
            {
            title: translate('status'),
            key: ['disk', `${index}`, 'status'],
            width: 100,
            render: (_, record, i) => {
              const current = record.disk?.[index]?._used;
              const previous = dataSource[i + 1]?.disk?.[index]?._used;

              if (current == null || previous == null) {
                return '-';
              }

              const between = current - previous;

              return between >= 0 ? (
                <Tag color="green">
                  <ArrowUpOutlined /> {formatSizeUnits(Math.abs(between))}
                </Tag>
              ) : (
                <Tag color="red">
                  <ArrowDownOutlined /> {formatSizeUnits(Math.abs(between))}
                </Tag>
              );
            },
          },
          ],
        });
      }
    });
    setDisks(array);
    mappingChar(dataSource);
  }, [dataSource]);

  useEffect(() => {
    if (disks.length > 0) {
      setColumns([...defaultColumns, ...disks]);
    }
  }, [disks]);

  useEffect(() => {
    if (options != undefined) {
      dispatch(monitor.history({ entity, options }));
    }
  }, [options]);

const handleOk = () => {
    modalServerProcess.close();
  };

  const handleCancel = () => {
    modalServerProcess.close();
  };

  return (
    <Modal
      title={translate('server_process_modal')}
      open={serverProcessModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
    >
        <ChartColumn
        data={chartData}
        xField="date"
        yField="value"
        name={translate('char_column_process_server')}
      />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px' }}>
        {chartLineData.map((line, index) =>
          line ? (
            <div key={index} style={{ flex: 1, minWidth: '300px' }}>
              <ChartLine
                name={translate(`char_disk_${index + 1}`)}
                data={line}
                xField="date"
                yField="value"
              />
            </div>
          ) : null
        )}
        </div>
        <ProTable
            bordered={true}
            columns={columns}
            dataSource={dataSource}
            request={handelDataTableLoad}
            rowKey="key"
            pagination={{
            ...pagination,
            pageSizeOptions: ['10', '50', '100', '1000'],
            showSizeChanger: true,
            }}
            filter={false}
            search={false}
            loading={listIsLoading}
        />
    </Modal>
  )
}
