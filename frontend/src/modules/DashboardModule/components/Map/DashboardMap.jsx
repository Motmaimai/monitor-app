import React, { useEffect, useState } from 'react';
import { Card, Col, Row } from 'antd';
import useLanguage from '@/locale/useLanguage';
import Map from '@/components/Map';
import { Temperature } from '@/components/Temperature';

export default function DashboardMap() {
  const translate = useLanguage();

  return (
    <>
      <Row gutter={12}>
        <Col span={24}>
          <Map
            room={'it_room_2'}
            htmlEx={
              <>
                <Temperature
                  x={22}
                  y={749}
                  id="6600e126cc32a2f216f43d81"
                  number={-6}
                  isAuto={false}
                />
                <Temperature
                  x={1023}
                  y={749}
                  id="6600e0b6cc32a2f216f43b5c"
                  number={0.5}
                  isAuto={false}
                />
              </>
            }
          />
        </Col>
      </Row>
    </>
  );
}
