import React, { useEffect, useState } from 'react';
import { Tabs } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { DashboardLayout } from '@/layout';
import DashboardMap from './components/Map/DashboardMap';

export default function DashboardModule() {
  const translate = useLanguage();

  return (
    <>
      <DashboardLayout>
        <DashboardMap />
      </DashboardLayout>
    </>
  );
}
