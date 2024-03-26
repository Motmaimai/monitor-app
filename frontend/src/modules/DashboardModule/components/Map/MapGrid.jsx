import useLanguage from '@/locale/useLanguage';
import { Card, Col, Row, Tree } from 'antd';
import { useNavigate } from 'react-router-dom';
import { request } from '@/request';
import { Pie } from '@ant-design/plots';
import { useEffect, useState } from 'react';

export default function MapGrid() {
  const translate = useLanguage();
  const navigate = useNavigate();
  const [treeServer, setTreeServer] = useState([]);
  const [activeServer, setActiveServer] = useState(0);
  const [inactiveServer, setInactiveServer] = useState(0);

  const [treeSwitch, setTreeSwitch] = useState([]);
  const [activeSwitch, setActiveSwitch] = useState(0);
  const [inactiveSwitch, setInactiveSwitch] = useState(0);

  const [treeUps, setTreeUps] = useState([]);
  const [activeUps, setActiveUps] = useState(0);
  const [inactiveUps, setInactiveUps] = useState(0);

  const pingAllServer = () => {
    let url = `/server/pingAll`;
    request.get({ entity: url }).then((res) => {
      if (res.success) {
        let data = res.result;
        let active = 0;
        let inactive = 0;
        setTreeServer(data);
        data.forEach((element) => {
          if (element.status) {
            active++;
          } else {
            inactive++;
          }
        });
        setActiveServer(active);
        setInactiveServer(inactive);
      }
    });
  };
  const pingAllSwitch = () => {
    let url = `/switch/pingAll`;
    request.get({ entity: url }).then((res) => {
      if (res.success) {
        let data = res.result;
        let active = 0;
        let inactive = 0;
        setTreeSwitch(data);
        data.forEach((element) => {
          if (element.status) {
            active++;
          } else {
            inactive++;
          }
        });
        setActiveSwitch(active);
        setInactiveSwitch(inactive);
      }
    });
  };
  const pingAllUps = () => {
    let url = `/ups/pingAll`;
    request.get({ entity: url }).then((res) => {
      if (res.success) {
        let data = res.result;
        let active = 0;
        let inactive = 0;
        setTreeUps(data);
        data.forEach((element) => {
          if (element.status) {
            active++;
          } else {
            inactive++;
          }
        });
        setActiveUps(active);
        setInactiveUps(inactive);
      }
    });
  };
  useEffect(() => {
    pingAllServer();
    pingAllSwitch();
    pingAllUps();
  }, []);

  return (
    <>
      <Row>
        <Col span="8" style={{ padding: 10 }}>
          <Card style={{ height: '100%' }} title={translate('server_status')} bordered={true}>
            <TreeItem data={treeServer} url="/server/monitor" />
          </Card>
        </Col>
        <Col span="8" style={{ padding: 10 }}>
          <Card style={{ height: '100%' }} title={translate('switch_status')} bordered={true}>
            <TreeItem data={treeSwitch} url="/switch/monitor" />
          </Card>
        </Col>
        <Col span="8" style={{ padding: 10 }}>
          <Card style={{ height: '100%' }} title={translate('ups_status')} bordered={true}>
            <TreeItem data={treeUps} url="/ups/monitor" />
          </Card>
        </Col>
      </Row>
      <Row>
        <Col span="8">
          <PieItem active={activeServer} inactive={inactiveServer} />
        </Col>
        <Col span="8">
          <PieItem active={activeSwitch} inactive={inactiveSwitch} />
        </Col>
        <Col span="8">
          <PieItem active={activeUps} inactive={inactiveUps} />
        </Col>
      </Row>
    </>
  );
}
const TreeItem = ({ data, url }) => {
  const navigate = useNavigate();
  const [html, setHtml] = useState();

  useEffect(() => {
    let result = [];
    data.map((item, i) => {
      result.push(
        <div
          onClick={() => {
            navigate(`${url}/${item?._id}`);
          }}
          key={i}
          className={item.status ? 'item active' : 'item inactive'}
        >
          <p>{item?.title}</p>
        </div>
      );
    });
    console.log(data);
    setHtml(result);
  }, [data]);

  return (
    <div>
      <div className="map-item">{html}</div>
    </div>
  );
};

const PieItem = ({ active, inactive }) => {
  const config = {
    data: [
      { type: 'Normally', value: active },
      { type: 'Inactive', value: inactive },
    ],
    angleField: 'value',
    colorField: 'type',
    paddingRight: 80,
    innerRadius: 0.6,
    label: {
      text: 'value',
      style: {
        fontWeight: 'bold',
      },
    },
    style: {
      fill: ({ type }) => {
        if (type === 'Normally') {
          return 'green';
        }
        return 'red';
      },
    },
  };

  return (
    <div>
      <Pie {...config} />
    </div>
  );
};
