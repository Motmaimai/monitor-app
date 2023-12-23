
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
import { formatSizeUnits } from '@/utils/helpers';

// const WS_URL = process.env.WS_URL;

const WS_URL = 'ws://127.0.0.1:8000';

const typesDef = {
    USER_EVENT: 'USER_EVENT',
    CONTENT_CHANGE: 'CONTENT_CHANGE'
}

export default function AnalyticServerMonitorCard({
    name = "Server Monitor"
}) {

    return (
        <Card title="Server Monitor Analytic" bordered={false} style={{ width: '100%', margin: '10px 0px 10px 0px' }}>
            <ServerItem name={name} url={WS_URL} />
        </Card>
    );
}


function ServerItem ({
    name = "Server Name",
    url = "ws://127.0.0.1:8000"
}) {
    const [message, setMessage] = useState('Demo');
    const [cpu, setCpu] = useState({});
    const [memory, setMemory] = useState({});
    const [disk, setDisk] = useState([]);
    const [os, setOs] = useState({});
    const [ipAddress, setIpAddress] = useState({});
    const [loading, setLoading] = useState(true);
    const [ping, setPing] = useState('');
    
    const { sendJsonMessage, readyState } = useWebSocket(url, {
        onOpen: () => {
            console.log('WebSocket connection established.');
        },
        share: true,
        filter: () => false,
        retryOnError: true,
        shouldReconnect: () => true,
        onMessage : (message) => {
            let data = JSON.parse(message.data);
            setCpu(data.cpu);
            setMemory(data.memory);
            setDisk(data.disk);
            setOs(data.os);
            setIpAddress(data.ip4);
            console.log("Disk : ", disk);
        }
    });
    
    const clickMessage = () => {
        setMessage("Check your");
    }

    useEffect(() => {
        if(readyState === ReadyState.OPEN) {
          sendJsonMessage({
            message,
            type: typesDef.USER_EVENT
          });
        }
    }, [message, sendJsonMessage, readyState]);

    useEffect(() => {
        if(cpu != null  && memory != null && os != null && ipAddress != null){
            setLoading(false);
        }else{
            setLoading(true);
        }
    }, [loading, cpu, memory, os, ipAddress])
    
    return (
        <div>
            <div className='body'>
                <Card title={`${name} : IP Address : ${loading ? 'Loading ...' : ipAddress}`} loading={loading}>
                    <Row>
                        <Col span={6}>
                            <h4>OS</h4>
                            <p>Platform : {os?.platform}</p>
                            <p>Distro : {os?.distro}</p>
                            <p>Release : {os?.release}</p>
                            <p>Codename : {os?.codename}</p>
                            <p>Kernel : {os?.kernel}</p>
                            <p>Arch : {os?.arch}</p>
                            <p>Hostname : {os?.hostname}</p>
                            <p>Fqdn : {os?.fqdn}</p>
                        </Col>
                        <Col span={6}>
                            <h4>CPU</h4>
                            <p>Model : { cpu?.brand }</p>
                            <p>Cpu : { cpu?.speed }</p>
                        </Col>
                        <Col span={6}>
                            <h4>RAM</h4>
                            <p>Total : { formatSizeUnits(memory?.total) }</p>
                            <p>Free : { formatSizeUnits(memory?.free) }</p>
                            <p>Used : { formatSizeUnits(memory?.used) }</p>
                        </Col>
                        <Col span={6}>
                            <h4>Disk</h4>
                            {(() => {
                                if (disk != null && disk != undefined){
                                    let html = [];
                                    disk.forEach((item, index) => {
                                        html.push(
                                          <div key={index}>
                                            <p>Device: {item.device}</p>
                                            <p>Type: {item.type}</p>
                                            <p>Device: {item.device}</p>
                                            <p>Size: {formatSizeUnits(item.size)}</p>
                                            <hr />
                                          </div>
                                        );
                                      });
                                    return (
                                        html
                                    )
                                }
                                return null;
                            })()}
                            
                        </Col>
                    </Row>
                </Card>
                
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
            <button onClick={clickMessage}>Click My</button>
        </div>
    )
}

