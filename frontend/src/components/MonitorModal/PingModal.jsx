import { useEffect, useState } from 'react';
import { Card, Col, Image, Modal, Row, Table, Tabs, Tag } from 'antd';

import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import CardPing from '../CardPing';

import image_hub from '../../style/images/device/hub.png';
import image_nvr from '../../style/images/device/nvr.png';
import image_switch from '../../style/images/device/switch.png';
import image_server from '../../style/images/device/server.png';
import image_ups from '../../style/images/device/ups.png';
import NvrInfo from '../NvrInfo';
import AlertHistory from '../AlertHistory';

import './style.css';

export default function PingModal() {
  const translate = useLanguage();
  const [image, setImage] = useState();
  const [html, setHtml] = useState();
  const { state, monitorContextAction } = useMonitorContext();
  const { pingModal } = state;
  const { modalPing } = monitorContextAction;

  const handleOk = () => {
    modalPing.close(pingModal.action);
  };

  const handleCancel = () => {
    modalPing.close();
  };

  useEffect(() => {
    switch (pingModal?.element?.type) {
      case 'ups':
        setImage(image_ups);
        setHtml(() => {
          return <AlertHistory ip4={pingModal?.element?.ip4} />;
        });
        break;
      case 'hub':
        setImage(image_hub);
        setHtml(() => {
          return <AlertHistory ip4={pingModal?.element?.ip4} />;
        });
        break;
      case 'server':
        setImage(image_server);
        setHtml(() => {
          return <AlertHistory ip4={pingModal?.element?.ip4} />;
        });
        break;
      case 'switch':
        setImage(image_switch);
        setHtml(() => {
          return <AlertHistory ip4={pingModal?.element?.ip4} />;
        });
        break;
      case 'nvr':
        setImage(image_nvr);
        setHtml(() => {
          return <NvrInfo ip4={pingModal?.element?.ip4} />;
        });
        break;
      default:
        break;
    }
  }, [pingModal]);

  return (
    <Modal
      title={translate('ping_modal')}
      open={pingModal?.isOpen}
      onOk={handleOk}
      onCancel={handleCancel}
      width={1500}
    >
      <Row gutter={[12, 0]}>
        <Col className="gutter-row" span={12}>
          <Card title={translate('device_information')} bordered={false} style={{ height: '100%' }}>
            <Image src={image} />
            <p>
              {translate('device_title')} : {pingModal?.element?.title}
            </p>
            <p>
              {translate('device_ip4')} : {pingModal?.element?.ip4}
            </p>
          </Card>
        </Col>
        <Col className="gutter-row" span={12}>
          <CardPing ip4={pingModal?.element?.ip4} />
        </Col>{' '}
        <Col className="gutter-row" span={24}>
          {html}
        </Col>
      </Row>
    </Modal>
  );
}
