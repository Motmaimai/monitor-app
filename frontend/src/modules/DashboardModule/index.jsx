import React, { useEffect, useState } from 'react';
import { Card, Col, Progress, Row, Table, Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import MapImage from './components/Map/MapImage';
import MapGrid from './components/Map/MapGrid';
import { DashboardLayout } from '@/layout';
import MapImageTwo from './components/Map/MapImageTwo';

export default function DashboardModule() {
  const translate = useLanguage();

  const items = [
    {
      key: '1',
      label: 'IT Room Map',
      children: <MapImageTwo />,
    },
    {
      key: '2',
      label: 'System Map',
      children: <MapGrid />,
    },
    // {
    //   key: '3',
    //   label: 'Report',
    //   children: <ReportSystem />,
    // },
    // {
    //   key: '4',
    //   label: 'IT Room Map 2',
    //   children: <MapImage />,
    // },
  ];

  const onChange = (key) => {
    console.log(key);
  };

  return (
    <>
      <DashboardLayout>
        <Tabs tabPosition="left" defaultActiveKey="1" items={items} onChange={onChange} />
      </DashboardLayout>
    </>
  );
}
