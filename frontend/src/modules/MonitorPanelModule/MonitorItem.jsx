import { useState, useEffect, useLayoutEffect } from 'react';
import { Divider } from 'antd';

import { Button } from 'antd';
import { PageHeader } from '@ant-design/pro-layout';
import { CloseCircleOutlined, LoginOutlined } from '@ant-design/icons';

import { useSelector, useDispatch } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import { generate as uniqueId } from 'shortid';
import { useNavigate, useParams } from 'react-router-dom';
import { selectCurrentItem } from '@/redux/monitor/selectors';
import NotFound from '@/components/NotFound';
import Loading from '@/components/Loading';

export default function MonitorItem({ config, MonitorView }) {
  const translate = useLanguage();
  const { entity, ENTITY_NAME } = config;
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { ip4 } = useParams();
  const [extra, setExtra] = useState([]);

  useLayoutEffect(() => {
    dispatch(monitor.findIp({ entity: config.entity, ip4 }));
  }, [ip4]);

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectCurrentItem);

  const handLogin = () => {
    console.log(entity == 'nvr', entity);
    switch (entity) {
      case 'nvr':
        // eslint-disable-next-line no-case-declarations
        let url = `http://${ip4}/doc/page/login.asp`;
        window.open(url, '_blank', 'noreferrer,width=1200,height=800');
        break;
      default:
        break;
    }
  };

  useEffect(() => {
    let action = [];
    if (entity == 'nvr') {
      action.push(
        <Button key={`${uniqueId()}`} onClick={handLogin} icon={<LoginOutlined />}>
          {translate('login')}
        </Button>
      );
    }
    action.push(
      <Button
        key={`${uniqueId()}`}
        onClick={() => {
          navigate(`/${entity.toLowerCase()}`);
        }}
        icon={<CloseCircleOutlined />}
      >
        {translate('clone')}
      </Button>
    );
    setExtra(action);
  }, [entity]);

  useEffect(() => {
    dispatch(monitor.resetState());
  }, []);

  return (
    <>
      <PageHeader
        onBack={() => {
          navigate(`/${entity.toLowerCase()}`);
        }}
        title={`${ENTITY_NAME}`}
        // subTitle="This is cuurent erp page"
        extra={extra}
        style={{
          padding: '20px 0px',
        }}
      ></PageHeader>
      <Divider dashed />
      <Loading isLoading={isLoading}>
        {isSuccess ? (
          <MonitorView config={config} selectedItem={currentResult} />
        ) : (
          <NotFound entity={entity} />
        )}
      </Loading>
    </>
  );
}
