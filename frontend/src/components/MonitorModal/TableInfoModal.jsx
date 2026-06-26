import { useEffect, useState } from 'react';
import { Modal, Table, Tag } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListItems } from '@/redux/monitor/selectors';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import './style.css';
import { ArrowDownOutlined, ArrowUpOutlined } from '@ant-design/icons';
import ChartLine from '@/modules/ChartModule/Line';

export default function TableInfoModal({tableName}) {
  const entity = 'table-history';
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { state, monitorContextAction } = useMonitorContext();
  const { result, isLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = result;
  const [chartData, setChartData] = useState([]);

  const { tableInfoModal } = state;
  const { modalTableInfo } = monitorContextAction;

  const columns = [
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDatetime(text);
      },
    },
    {
      title: translate('table_name'),
      dataIndex: 'name',
      key: 'name',
    },
    {
      title: translate('numberRow'),
      dataIndex: 'numberRow',
      key: 'numberRow',
      render: (text) => {
        return text.toFixed(0);
      },
    },
    {
      title: translate('totalSpace'),
      dataIndex: 'totalSpace',
      key: 'totalSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
    {
      title: translate('usedSpace'),
      dataIndex: 'usedSpace',
      key: 'usedSpace',
      render: (text) => {
        return formatSizeUnits(text * 1024);
      },
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      key: 'status',
      width: 100,
      render: (_, record, i) => {
        let status = 'up';
        let after = record;
        let between = 0;
        if (i < dataSource.length - 1) {
          let before = dataSource[i + 1];
          if (after.usedSpace < before.usedSpace) {
            status = 'down';
          }
          between = (after.usedSpace - before.usedSpace) * 1024;
        }

        return status === 'up' ? (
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
  ];

  const mappingChar = (data) => {
    let array = [];
    data.forEach((element) => {
      array.push({
        date: formatDatetime(element.created),
        value: parseInt(element.numberRow),
      });
    });

    setChartData(array);
  };

  const handleOk = () => {
    modalTableInfo.close();
  };

  const handleCancel = () => {
    modalTableInfo.close();
  };

  const handelDataTableLoad = (pagination) => {
    const options = {
      page: pagination.current || 1,
      items: pagination.pageSize || 10,
      name: tableName,
    };
    dispatch(monitor.list({ entity, options }));
  };

  useEffect(() => {
    if(tableName){
        const options = {
            name : tableName
        }
        dispatch(monitor.list({entity, options}));
    }
  },[tableName])

  useEffect(() => {
    mappingChar(dataSource);
  }, [dataSource]);

  return (
    <Modal
      title={translate('table_info_modal')}
      open={tableInfoModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
    >
        <ChartLine
            name={translate('char_number_row')}
            data={chartData}
            xField="date"
            yField="value"
        />
        <Table 
            dataSource={dataSource} 
            columns={columns} 
            pagination={pagination}
            loading={isLoading}
            onChange={handelDataTableLoad}
        />
    </Modal>
  )
}
