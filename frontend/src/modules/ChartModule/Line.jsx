import React, { useEffect, useState, useId } from 'react';
import { Line } from '@antv/g2plot';
import { Card } from 'antd';

export default function ChartLine(
    {
        name = 'Line',
        data =  dataMock,
        xField = 'day',
        yField = 'value',
    }
) {
    const id  = useId();

    useEffect( () => {
        const line = new Line(`chat-line-${id}`, {
            data,
            xField: xField,
            yField: yField,
        });
        
        line.render();
    },[])  
    
    return (
        <Card title={name} bordered={false} style={{ width: '100%' }}>
            <div id={`chat-line-${id}`}></div>
        </Card>
    )
}

const dataMock = [
    { day: '01/12/2023', value: 3, type: 'C' },
    { day: '02/12/2023', value: 4, type: 'C' },
    { day: '03/12/2023', value: 3.5, type: 'C' },
    { day: '04/12/2023', value: 5, type: 'C' },
    { day: '05/12/2023', value: 4.9, type: 'C' },
    { day: '06/12/2023', value: 6, type: 'C' },
    { day: '07/12/2023', value: 7, type: 'C' },
    { day: '08/12/2023', value: 9, type: 'C' },
    { day: '09/12/2023', value: 13, type: 'C' },
]