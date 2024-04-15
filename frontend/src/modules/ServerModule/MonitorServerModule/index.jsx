import NotFound from '@/components/NotFound';
import { MonitorLayout } from '@/layout';
import PageLoader from '@/components/PageLoader';
import { monitor } from '@/redux/monitor/actions';
import { selectCurrentItem } from '@/redux/monitor/selectors';
import { useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import ProcessTable from './ProcessTable';
import ServerInformation from './ServerInfomation';

export default function ProcessServerModule({ config }) {
  const dispatch = useDispatch();
  const { ip4 } = useParams();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    dispatch(monitor.findIp({ entity: config.entity, ip4 }));
  }, [ip4]);

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectCurrentItem);

  if (isLoading) {
    return (
      <MonitorLayout>
        <PageLoader />
      </MonitorLayout>
    );
  } else
    return (
      <MonitorLayout>
        {isSuccess ? (
          <div>
            <ServerInformation selectedItem={currentResult} />
            <ProcessTable selectedItem={currentResult} />
          </div>
        ) : (
          <NotFound entity={config.entity} />
        )}
      </MonitorLayout>
    );
}
