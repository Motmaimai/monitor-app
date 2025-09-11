import React, { useEffect, useState } from 'react';
import { Col, Flex, Row } from 'antd';
import useLanguage from '@/locale/useLanguage';
import MapCanvas from '@/components/MapCanvas';
import { Temperature } from '@/components/Temperature';
import { useMonitorContext } from '@/context/monitor';

export default function DashboardMap() {
  const translate = useLanguage();
  const { monitorContextAction } = useMonitorContext();
  const { isAuto } = monitorContextAction;

  return (
    <>
      <Row gutter={12}>
        <Col span={24}>
          <Flex style={{ display: 'flex' }}>
            <MapCanvas
              room={'it_room_canvas'}
              fullHeight={true}
              htmlEx={
                <>
                  <Temperature
                    x={30}
                    y={800}
                    id="6600e126cc32a2f216f43d81"
                    number={-2}
                    ip="155.99"
                    isAuto={isAuto}
                  />
                  <Temperature
                    x={1440}
                    y={20}
                    temperature={25.4}
                    id="6600e0b6cc32a2f216f43b5c"
                    number={-2}
                    isAuto={isAuto}
                    ip="190.190"
                  />
                </>
              }
            />
          </Flex>
        </Col>
      </Row>
    </>
  );
}
