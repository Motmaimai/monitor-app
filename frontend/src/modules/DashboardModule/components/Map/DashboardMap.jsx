import React, { useEffect, useState } from 'react';
import { Button, Card, Col, Flex, Row } from 'antd';
import useLanguage from '@/locale/useLanguage';
import MapCanvas from '@/components/MapCanvas';
import { Temperature } from '@/components/Temperature';

export default function DashboardMap() {
  const translate = useLanguage();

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
                  <Temperature x={20} y={760} temperature={26} />
                  <Temperature x={1020} y={760} temperature={25.4} />
                </>
              }
            />
          </Flex>
        </Col>
      </Row>
    </>
  );
}
