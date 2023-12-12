import React, { useEffect, useState, useId } from 'react';
import { Gauge } from '@antv/g2plot';
import { Card } from 'antd';

export default function ChartGauge(
    {
        name = 'Gauge',
        data = [],
    }
) {
    const id  = useId();

    useEffect( () => {
        const gauge = new Gauge(`chat-gauge-${id}`, {
            percent: 0.75,
            radius: 0.75,
            range: {
              color: '#30BF78',
              width: 12,
            },
            indicator: {
              pointer: {
                style: {
                  stroke: '#D0D0D0',
                },
              },
              pin: {
                style: {
                  stroke: '#D0D0D0',
                },
              },
            },
            statistic: {
              content: {
                formatter: ({ percent }) => `CPU ${(percent * 100).toFixed(0)}%`,
              },
              style: {
                fontSize: 60,
              },
            },
            gaugeStyle: {
              lineCap: 'round',
            },
          });
          gauge.render();
    },[])
   
    
    return (
        <Card title={name} bordered={false} style={{ width: '100%' }}>
           <div id={`chat-gauge-${id}`}></div>
        </Card>
    )
}