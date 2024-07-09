import React, { useEffect, useState, useId } from 'react';
import { Card } from 'antd';
import { Column } from '@ant-design/plots';

export default function ChartColumnPercent({
  name = 'Column',
  data = dataMock,
  xField = 'year',
  yField = 'value',
  colorField = 'country',
}) {
  const config = {
    data,
    xField: xField,
    yField: yField,
    colorField: colorField,
    percent: true,
    stack: true,
    interaction: {
      tooltip: {
        shared: true,
      },
    },
    tooltip: { channel: 'y0', valueFormatter: '.0%' },
  };

  return (
    <Card title={name} bordered={false} style={{ width: '100%' }}>
      <Column {...config} />
    </Card>
  );
}

const dataMock = [
  {
    country: 'Asia',
    year: '1750',
    value: 502,
  },
  {
    country: 'Asia',
    year: '1800',
    value: 635,
  },
  {
    country: 'Asia',
    year: '1850',
    value: 809,
  },
  {
    country: 'Asia',
    year: '1900',
    value: 947,
  },
  {
    country: 'Asia',
    year: '1950',
    value: 1402,
  },
  {
    country: 'Asia',
    year: '1999',
    value: 3634,
  },
  {
    country: 'Asia',
    year: '2050',
    value: 5268,
  },
  {
    country: 'Africa',
    year: '1750',
    value: 106,
  },
  {
    country: 'Africa',
    year: '1800',
    value: 107,
  },
  {
    country: 'Africa',
    year: '1850',
    value: 111,
  },
  {
    country: 'Africa',
    year: '1900',
    value: 133,
  },
  {
    country: 'Africa',
    year: '1950',
    value: 221,
  },
  {
    country: 'Africa',
    year: '1999',
    value: 767,
  },
  {
    country: 'Africa',
    year: '2050',
    value: 1766,
  },
];
