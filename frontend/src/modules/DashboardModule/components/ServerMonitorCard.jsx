
import { CloudServerOutlined } from '@ant-design/icons';
import { Card, Col, Row } from 'antd';
import React, { useEffect, useState } from 'react';

import useWebSocket, { ReadyState } from 'react-use-websocket';
import "./style.css";

import ChartGauge from '@/modules/ChartModule/Gauge';
import ChartLiquid from '@/modules/ChartModule/Liquid';
import ChartColumn from '@/modules/ChartModule/Column';
import ChartMultipleLine from '@/modules/ChartModule/MultipleLine';
import ChartBarPlot from '@/modules/ChartModule/BarPlot';

// const WS_URL = process.env.WS_URL;

const WS_URL = 'ws://127.0.0.1:8000';

const typesDef = {
    USER_EVENT: 'USER_EVENT',
    CONTENT_CHANGE: 'CONTENT_CHANGE'
}

export default function AnalyticServerMonitorCard() {
    const [message, setMessage] = useState('Demo');
    const [ping, setPing] = useState('');

    const { sendJsonMessage, readyState } = useWebSocket(WS_URL, {
        onOpen: () => {
            console.log('WebSocket connection established.');
        },
        share: true,
        filter: () => false,
        retryOnError: true,
        shouldReconnect: () => true,
        onMessage : (message) => {
            console.log(message);
            setPing(message.data);
        }
    });
      
    useEffect(() => {
        if(readyState === ReadyState.OPEN) {
          sendJsonMessage({
            message,
            type: typesDef.USER_EVENT
          });
        }
    }, [message, sendJsonMessage, readyState]);

    const clickMessage = () => {
        setMessage("Check your");
    }

    return (
        <Card title="Server Monitor" bordered={false} style={{ width: '100%', margin: '10px 0px 10px 0px' }}>
            <ServerItem />
            <h3>{ ping }</h3>
            <button onClick={clickMessage}>Click My</button>
        </Card>
    );
}


function ServerItem ({
    name = "Server Name"
}) {
    return (
        <div>
            <div className='title'>
                <CloudServerOutlined />
                <h3>{name}</h3>
            </div>
            <div className='body'>
                <Row>
                    <Col span={12}>
                        <ChartGauge />
                    </Col>
                    <Col span={12}>
                        <ChartLiquid />
                    </Col>
                    <Col span={12}>
                        <ChartColumn/>
                    </Col>
                    <Col span={12}>
                        <ChartMultipleLine />
                    </Col>
                    <Col span={12}>
                        <ChartBarPlot />
                    </Col>
                </Row>
            </div>
        </div>
    )
}

