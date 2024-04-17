import NotFound from '@/components/NotFound';

import { MonitorLayout } from '@/layout';
import UpdateItem from '@/modules/MonitorPanelModule/UpdateItem';
import HubForm from '@/modules/HubModule/Forms/HubForm';
import PageLoader from '@/components/PageLoader';

import { monitor } from '@/redux/monitor/actions';
import { selectReadItem } from '@/redux/monitor/selectors';
import { useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams } from 'react-router-dom';

export default function UpdateHubModule({ config }) {
  const dispatch = useDispatch();

  const { id } = useParams();

  useLayoutEffect(() => {
    dispatch(monitor.read({ entity: config.entity, id }));
  }, [id]);

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectReadItem);

  useLayoutEffect(() => {
    if (currentResult) {
      dispatch(monitor.currentAction({ actionType: 'update', data: currentResult }));
    }
  }, [currentResult]);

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
          <UpdateItem config={config} UpdateForm={HubForm} />
        ) : (
          <NotFound entity={config.entity} />
        )}
      </MonitorLayout>
    );
}
