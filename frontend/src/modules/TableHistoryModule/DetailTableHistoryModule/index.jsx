import Loading from '@/components/Loading';
import { MonitorLayout } from '@/layout';
import useLanguage from '@/locale/useLanguage';
import { ArrowDownOutlined, ArrowUpOutlined, CloseCircleOutlined, FileExcelOutlined } from '@ant-design/icons';
import { PageHeader } from '@ant-design/pro-layout';
import { Button, Divider, Table, Tag } from 'antd';
import { useEffect, useLayoutEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { generate as uniqueId } from 'shortid';
import { monitor } from '@/redux/monitor/actions';
import { ProTable } from '@ant-design/pro-components';
import { formatDatetime, formatSizeUnits } from '@/utils/helpers';
import { selectListItems } from '@/redux/monitor/selectors';
import ChartLine from '@/modules/ChartModule/Line';
import { Excel } from 'antd-table-saveas-excel';

export default function DetailTableHistoryModule({ config }) {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  let { entity } = config;
  const { tableName } = useParams();
  const [options, setOptions] = useState();
  const [chartData, setChartData] = useState([]);
  const { result: listResult, isLoading: listIsLoading } = useSelector(selectListItems);
  const { pagination, items: dataSource } = listResult;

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
      key: 'hide',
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
    {
      title: translate('status'), 
      dataIndex: 'status', 
      key: 'statusText',
      hidden: true,
      render: (_, record, i) => {
        let status = 'up';
        let between = 0;
        if (i < dataSource.length - 1) {
          let before = dataSource[i + 1];
          if (record.usedSpace < before.usedSpace) status = 'down';
          between = (record.usedSpace - before.usedSpace) * 1024;
        }
        // Trả về text thuần, KHÔNG có HTML/Tag/Icon
        return `${status === 'up' ? '+' : '-'}${formatSizeUnits(Math.abs(between))}`;
      },
    },
  ];

  const handelExportExcel = () => {
    let columnExcel = columns.filter(function (element) {
      return element.key != 'hide' && element.key != 'action';
    });

    const excel = new Excel();
    excel
      .addSheet(`${entity}`)
      .addColumns(columnExcel)
      .addDataSource(dataSource, {
        str2Percent: true,
      })
      .saveAs(`${entity}.xlsx`);
  };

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

  const handelDataTableLoad = (pagination) => {
    const option = {
      ...options,
      page: pagination.current || 1,
      items: pagination.pageSize || 20,
      name: tableName,
    };
    setOptions(option);
  };

  useLayoutEffect(() => {
    const options = {
      page: pagination.current || 1,
      items: pagination.pageSize || 20,
      name: tableName,
    };
    dispatch(monitor.list({ entity, options }));
  }, [tableName]);

  useEffect(() => {
    mappingChar(dataSource);
  }, [dataSource]);

  useEffect(() => {
    if (options != undefined) {
      dispatch(monitor.list({ entity, options }));
    }
  }, [options]);

  return (
    <MonitorLayout>
      <>
        <PageHeader
          onBack={() => {
            navigate(`/${entity.toLowerCase()}`);
          }}
          title={translate('table_info')}
          ghost={false}
          // subTitle="This is create page"
          extra={[
            <Button
              key={`${uniqueId()}`}
              onClick={() => navigate(`/${entity.toLowerCase()}`)}
              icon={<CloseCircleOutlined />}
            >
              {translate('cancel')}
            </Button>,
          ]}
          style={{
            padding: '20px 0px',
          }}
        ></PageHeader>
        <Divider dashed />
        <Loading isLoading={false}></Loading>
        <ChartLine
          name={translate('char_number_row')}
          data={chartData}
          xField="date"
          yField="value"
        />
        <ProTable
          bordered={true}
          columns={columns}
          dataSource={dataSource}
          request={handelDataTableLoad}
          rowKey="key"
          pagination={{
            ...pagination,
            pageSizeOptions: ['10', '20', '50', '100', '1000'],
            showSizeChanger: true,
          }}
          filter={false}
          search={false}
          loading={listIsLoading}
          toolBarRender={() => [
            <Button onClick={handelExportExcel} key="excel" icon={<FileExcelOutlined />}>
              {translate('export_excel')}
            </Button>,
          ]}
        />
      </>
    </MonitorLayout>
  );
}
