import React, { useEffect, useState, useId } from 'react';
import { Card } from 'antd';
import { Column } from '@antv/g2plot';

export default function ChartColumn(
    {
        name = 'Column',
        data = [
            {
                name: 'RAM',
                月份: 'Jan.',
                月均降雨量: 18.9,
            },
            {
                name: 'RAM',
                月份: 'Feb.',
                月均降雨量: 28.8,
            },
            {
                name: 'RAM',
                月份: 'Mar.',
                月均降雨量: 39.3,
            },
            {
                name: 'RAM',
                月份: 'Apr.',
                月均降雨量: 81.4,
            },
            {
                name: 'RAM',
                月份: 'May',
                月均降雨量: 47,
            },
            {
                name: 'RAM',
                月份: 'Jun.',
                月均降雨量: 20.3,
            },
            {
                name: 'RAM',
                月份: 'Jul.',
                月均降雨量: 24,
            },
            {
                name: 'RAM',
                月份: 'Aug.',
                月均降雨量: 35.6,
            },
            {
                name: 'CPU',
                月份: 'Jan.',
                月均降雨量: 12.4,
            },
            {
                name: 'CPU',
                月份: 'Feb.',
                月均降雨量: 23.2,
            },
            {
                name: 'CPU',
                月份: 'Mar.',
                月均降雨量: 34.5,
            },
            {
                name: 'CPU',
                月份: 'Apr.',
                月均降雨量: 99.7,
            },
            {
                name: 'CPU',
                月份: 'May',
                月均降雨量: 52.6,
            },
            {
                name: 'CPU',
                月份: 'Jun.',
                月均降雨量: 35.5,
            },
            {
                name: 'CPU',
                月份: 'Jul.',
                月均降雨量: 37.4,
            },
            {
                name: 'CPU',
                月份: 'Aug.',
                月均降雨量: 42.4,
            },
        ],
        xField = '月份',
        yField = '月均降雨量'
        
    }
) {
    
    const id = useId();
    useEffect(() => {
        if(data.length > 0) {
            const plot = new Column(`chart-column-${id}`, {
                data,
                isGroup: true,
                xField: xField,
                yField: yField,
                seriesField: 'name',
                interactions: [{ type: 'element-selected' }]
            });
            plot.render();
        }
    },[data])


    return (
        <Card title={name} bordered={false} style={{ width: '100%' }}>
            <div id={`chart-column-${id}`}></div>
        </Card>
    )
}