import NotFound from '@/components/NotFound';
import { MonitorLayout } from '@/layout';
import PageLoader from '@/components/PageLoader';
import { monitor } from '@/redux/monitor/actions';
import { selectReadItem } from '@/redux/monitor/selectors';
import { useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';

export default function MonitorServerModule({ config }) {
  const dispatch = useDispatch();
  const { id } = useParams();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    dispatch(monitor.read({ entity: config.entity, id }));
  }, [id]);

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectReadItem);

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
            <h1>Ok man</h1>
          </div>
        ) : (
          <NotFound entity={config.entity} />
        )}
      </MonitorLayout>
    );
}
