import { useEffect, useState } from 'react';
import { Button, Card, Col, DatePicker, Form, Input, Modal, Row, Select, Table } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListCapacityItem } from '@/redux/monitor/selectors';
import tableList from '@/utils/tableList';
import { formatSizeUnits } from '@/utils/helpers';
import './style.css';

const { RangePicker } = DatePicker;

const rangeConfig = {
  rules: [
    {
      type: 'array',
      required: false,
      message: 'Please select time!',
    },
  ],
};

export default function CapacityModal() {
  const entity = 'table-history';
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { state, monitorContextAction } = useMonitorContext();
  const { result: listCapacity, isLoading: loading } = useSelector(selectListCapacityItem);

  const { capacityModal } = state;
  const { modalCapacity } = monitorContextAction;
  const [form] = Form.useForm();

  const columns = [
    {
      title: translate('date_check'),
      dataIndex: 'dateCheck',
      key: 'dateCheck',
    },
    {
      title: translate('table'),
      dataIndex: 'table',
      key: 'table',
    },
    {
      title: translate('table_before'),
      children: [
        {
          title: translate('number_row'),
          dataIndex: ['tableBefore', 'numberRow'],
          key: ['tableBefore', 'numberRow'],
          render: (text) => {
            return text.toFixed(0);
          },
        },
        {
          title: translate('total_space'),
          dataIndex: ['tableBefore', 'totalSpace'],
          key: ['tableBefore', 'totalSpace'],
          render: (text) => {
            return formatSizeUnits(text * 1024);
          },
        },
      ],
    },
    {
      title: translate('table_after'),
      children: [
        {
          title: translate('number_row'),
          dataIndex: ['tableAfter', 'numberRow'],
          key: ['tableAfter', 'numberRow'],
          render: (text) => {
            return text.toFixed(0);
          },
        },
        {
          title: translate('total_space'),
          dataIndex: ['tableAfter', 'totalSpace'],
          key: ['tableAfter', 'totalSpace'],
          render: (text) => {
            return formatSizeUnits(text * 1024);
          },
        },
      ],
    },
  ];

  const handleOk = () => {
    modalCapacity.close();
  };

  const handleCancel = () => {
    modalCapacity.close();
  };

  const onSubmit = (fieldsValue) => {
    const jsonData = {};
    jsonData.table_name = fieldsValue.table_name;
    if (fieldsValue.range_picker !== undefined) {
      jsonData.start_date = fieldsValue?.range_picker[0];
      jsonData.end_date = fieldsValue?.range_picker[1];
    }
    dispatch(monitor.capacityCheck({ entity, jsonData }));
  };

  const onRefresh = () => {
    form.resetFields();
  };

  return (
    <Modal
      title={translate('check_capacity_modal')}
      open={capacityModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
    >
      <Card style={{ width: '100%' }} title={translate('check_capacity_modal')}>
        <Form form={form} layout="vertical" onFinish={onSubmit}>
          <Row gutter={[12, 0]}>
            <Col className="gutter-row" span={8}>
              <Form.Item
                name="table_name"
                label={translate('table_name')}
                rules={[
                  {
                    required: true,
                    message: 'Please input your name!',
                  },
                ]}
              >
                <Select
                  showSearch
                  placeholder="Select a person"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                  options={tableList}
                />
              </Form.Item>
            </Col>

            <Col className="gutter-row" span={8}>
              <Form.Item
                style={{
                  display: 'inline-block',
                }}
                name="range_picker"
                label={translate('range_picker')}
                {...rangeConfig}
                rules={[
                  {
                    required: true,
                    message: 'Please input your name!',
                  },
                ]}
              >
                <RangePicker
                  style={{
                    width: '100%',
                  }}
                />
              </Form.Item>
            </Col>
          </Row>
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              style={{ float: 'right' }}
              icon={<SearchOutlined />}
            >
              Search
            </Button>
            <Button
              onClick={onRefresh}
              style={{ float: 'right', marginRight: '10px' }}
              icon={<ReloadOutlined />}
            >
              Refresh
            </Button>
          </Form.Item>
        </Form>
      </Card>
      <Table dataSource={listCapacity} columns={columns} loading={loading} />;
    </Modal>
  );
}
