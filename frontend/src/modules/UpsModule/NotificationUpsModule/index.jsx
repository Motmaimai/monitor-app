/* eslint-disable no-prototype-builtins */
import React, { useState } from 'react';
import { MonitorLayout } from '@/layout';
import NotificationTable from './NotificationTable';
import HistoryItem from '@/modules/MonitorPanelModule/HistoryItem';

export default function NotificationUpsModule({ config }) {
  return (
    <MonitorLayout>
      <HistoryItem config={config} HistoryView={NotificationTable} />
    </MonitorLayout>
  );
}
