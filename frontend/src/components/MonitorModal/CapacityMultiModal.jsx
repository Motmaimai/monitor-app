import { useEffect, useState } from 'react';
import {
  Button,
  Card,
  Checkbox,
  Col,
  DatePicker,
  Divider,
  Form,
  Input,
  Modal,
  Row,
  Select,
  Table,
} from 'antd';

import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';

const { RangePicker } = DatePicker;
import './style.css';
import { ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { selectListCapacityItem } from '@/redux/monitor/selectors';
import tableArray from '@/utils/tableArray';

const CheckboxGroup = Checkbox.Group;

const rangeConfig = {
  rules: [
    {
      type: 'array',
      required: false,
      message: 'Please select time!',
    },
  ],
};

export default function CapacityMultiModal() {
  const entity = 'table-history';
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { state, monitorContextAction } = useMonitorContext();
  const { result: listCapacity, isLoading: loading } = useSelector(selectListCapacityItem);

  const { capacityMultiModal } = state;
  const { modalCapacityMulti } = monitorContextAction;
  const [form] = Form.useForm();

  const [checkedList, setCheckedList] = useState([]);
  const plainOptions = tableArray;

  const checkAll = plainOptions.length === checkedList.length;
  const indeterminate = checkedList.length > 0 && checkedList.length < plainOptions.length;

  const columns = [
    {
      title: translate('tableName'),
      dataIndex: 'tableName',
      key: 'tableName',
    },
    {
      title: translate('count'),
      dataIndex: 'count',
      key: 'count',
    },
  ];

  const handleOk = () => {
    modalCapacityMulti.close();
  };

  const handleCancel = () => {
    modalCapacityMulti.close();
  };

  const onSubmit = (fieldsValue) => {
    const jsonData = {};
    jsonData.table_name = checkedList;
    if (fieldsValue.range_picker !== undefined) {
      jsonData.start_date = fieldsValue?.range_picker[0];
      jsonData.end_date = fieldsValue?.range_picker[1];
    }
    dispatch(monitor.capacityCheckMulti({ entity, jsonData }));
  };

  const onChange = (list) => {
    setCheckedList(list);
  };

  const onCheckAllChange = (e) => {
    setCheckedList(e.target.checked ? plainOptions : []);
  };

  const onRefresh = () => {
    form.resetFields();
  };

  return (
    <Modal
      title={translate('check_capacity_multi_modal')}
      open={capacityMultiModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
    >
      <Card style={{ width: '100%' }} title={translate('check_capacity_multi_modal')}>
        <Form form={form} layout="vertical" onFinish={onSubmit}>
          <Row gutter={[12, 0]}>
            <Col className="gutter-row" span={24}>
              <Form.Item
                name="table_name"
                label={translate('table_name')}
                rules={[
                  {
                    required: false,
                  },
                ]}
              >
                <Checkbox
                  indeterminate={indeterminate}
                  onChange={onCheckAllChange}
                  checked={checkAll}
                >
                  Check all
                </Checkbox>
                <Divider />
                <CheckboxGroup options={plainOptions} value={checkedList} onChange={onChange} />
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
      <Table dataSource={listCapacity} columns={columns} loading={loading} />
    </Modal>
  );
}
