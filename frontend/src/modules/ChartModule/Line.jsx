import React, { useState, useEffect } from 'react';
import { Line } from '@ant-design/plots';
import { Card } from 'antd';

export default function ChartLine({ name = 'Chart Line', data, xField, yField }) {
  const config = {
    data,
    padding: 'auto',
    xField: xField,
    yField: yField,
    xAxis: {
      tickCount: 5,
    },
  };

  return (
    <Card title={name} bordered={false} style={{ width: '100%' }}>
      <Line {...config} />
    </Card>
  );
}
