import NotFound from '@/components/NotFound';
import { MonitorLayout } from '@/layout';
import MonitorUpsItem from './MonitorUpsItem';

import PageLoader from '@/components/PageLoader';
import { monitor } from '@/redux/monitor/actions';
import { selectCurrentItem } from '@/redux/monitor/selectors';
import { useEffect, useLayoutEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useParams, useNavigate } from 'react-router-dom';
import ConfirmModal from '@/components/MonitorModal/ConfirmModal';

export default function MonitorUpsModule({ config }) {
  const dispatch = useDispatch();
  const { ip4 } = useParams();
  const navigate = useNavigate();

  useLayoutEffect(() => {
    dispatch(monitor.findIp({ entity: config.entity, ip4 }));
  }, [ip4]);

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectCurrentItem);

  useEffect(() => {
    console.log('isLoading : ', isLoading);
  }, [isLoading]);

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
            <MonitorUpsItem config={config} selectedItem={currentResult} />
            <ConfirmModal config={config}></ConfirmModal>
          </div>
        ) : (
          <NotFound entity={config.entity} />
        )}
      </MonitorLayout>
    );
}
