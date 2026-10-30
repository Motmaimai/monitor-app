import React, { useEffect, useState } from 'react';
import {
  Alert,
  Badge,
  Button,
  Tooltip,
  Divider,
  Input,
  Modal,
  Table,
  Col,
  DatePicker,
  Form,
  Row,
  Tag,
} from 'antd';
import useLanguage from '@/locale/useLanguage';
import { BellOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { useDispatch, useSelector } from 'react-redux';
import { monitor } from '@/redux/monitor/actions';
import { formatDatetime } from '@/utils/helpers';
import { useMonitorContext } from '@/context/monitor';
import { request } from '@/request';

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

export default function Notification() {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const [isOpen, setIsOpen] = useState(false);
  const [count, setCount] = useState(0);
  const [items, setItems] = useState([]);
  const { state, monitorContextAction } = useMonitorContext();
  const { isAuto, isFullScreen } = state;
  const [option, setOption] = useState({});

  const [form] = Form.useForm();

  const entity = 'alert';

  const columns = [
    {
      title: translate('translate'),
      dataIndex: 'ip4',
      key: 'ip4',
    },
    {
      title: translate('type'),
      dataIndex: 'type',
      key: 'type',
    },
    {
      title: translate('status'),
      dataIndex: 'status',
      key: 'status',
      render: (text) => {
        return text == 'error' ? <Tag color="red">{text}</Tag> : <Tag color="green">{text}</Tag>;
      },
    },
    {
      title: translate('created'),
      dataIndex: 'created',
      key: 'created',
      render: (text) => {
        return formatDatetime(text);
      },
    },
  ];

  const handClick = () => {
    setIsOpen(true);
  };

  const handConfirmAll = (logs) => {
    logs.forEach((log) => {
      dispatch(monitor.update({ entity, id: log._id, jsonData: { isView: true } }));
    });
    setCount(0);
  };

  const onSubmit = (fieldsValue) => {
    let jsonData = {};
    if (fieldsValue.ip4 != undefined) {
      jsonData.ip4 = fieldsValue.ip4;
    }
    if (fieldsValue.range_picker !== undefined) {
      jsonData.start_date = fieldsValue?.range_picker[0];
      jsonData.end_date = fieldsValue?.range_picker[1];
    }
    setOption({ ...option, ...jsonData });
  };

  const onRefresh = () => {
    form.resetFields();
  };

  useEffect(() => {
    let url = `alert/list`;
    request.get({ entity: url, options: option }).then((response) => {
      if (Array.isArray(response.result)) {
        let data = response.result.map((x, index) => {
          return {
            key: index,
            ...x,
          };
        });
        setItems(data);
      }
      setCount(response?.pagination?.count || 0);
    });
  }, [option]);

  useEffect(() => {
    setOption({ isView: false });
  }, []);

  return (
    <>
      {/* Chuông thông báo ở header (trước đây là nút nổi góc màn hình) */}
      <Tooltip title={translate('alert_unread')}>
        <Badge count={count} size="small" overflowCount={99}>
          <Button type="text" size="small" onClick={handClick} icon={<BellOutlined />} aria-label="alerts" />
        </Badge>
      </Tooltip>
      <Modal
        width={800}
        open={isOpen}
        onOk={() => {
          setIsOpen(false);
          handConfirmAll(items);
        }}
        onCancel={() => {
          setIsOpen(false);
        }}
        okText={translate('confirm_all')}
        title={translate('top_10_notification')}
        footer={(_, { OkBtn, CancelBtn }) => (
          <>
            <CancelBtn />
            <OkBtn />
          </>
        )}
      >
        <Form form={form} layout="vertical" onFinish={onSubmit}>
          <Row gutter={[12, 0]}>
            <Col className="gutter-row" span={12}>
              <Form.Item
                name="ip4"
                label={translate('ip4')}
                rules={[
                  {
                    required: false,
                    message: 'Please input your ip4!',
                  },
                ]}
              >
                <Input />
              </Form.Item>
            </Col>

            <Col className="gutter-row" span={12}>
              <Form.Item
                style={{
                  display: 'inline-block',
                }}
                name="range_picker"
                label={translate('range_picker')}
                {...rangeConfig}
                rules={[
                  {
                    required: false,
                    message: 'Please input range picker!',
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
        <Table
          dataSource={items}
          expandable={{
            expandedRowRender: (record) => (
              <p
                style={{
                  margin: 0,
                  padding: 10,
                  boxSizing: 'border-box',
                  whiteSpace: 'pre-line',
                  backgroundColor: 'black',
                  color: 'white',
                }}
              >
                {record.ping.output}
              </p>
            ),
            rowExpandable: (record) => record.status !== 'success',
          }}
          columns={columns}
        />
        {/* {html} */}
      </Modal>
    </>
  );
}
