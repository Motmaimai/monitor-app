import { useEffect, useLayoutEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useParams } from 'react-router-dom';
import { monitor } from '@/redux/monitor/actions';
import { selectCurrentItem } from '@/redux/monitor/selectors';
import NotFound from '@/components/NotFound';
import { DeviceDetailHeader, LoadingState } from '@/components/infra';

/** Khung trang chi tiết thiết bị: tải thiết bị theo IP, header thống nhất, nội dung theo loại. */
export default function MonitorItem({ config, MonitorView }) {
  const { entity } = config;
  const dispatch = useDispatch();
  const { ip4 } = useParams();

  useLayoutEffect(() => {
    dispatch(monitor.findIp({ entity: config.entity, ip4 }));
  }, [ip4]);

  const { result: currentResult, isSuccess, isLoading = true } = useSelector(selectCurrentItem);

  useEffect(() => {
    dispatch(monitor.resetState());
  }, []);

  if (isLoading) return <LoadingState rows={8} />;
  if (!isSuccess) return <NotFound entity={entity} />;

  return (
    <>
      <DeviceDetailHeader entity={entity} device={currentResult} />
      <MonitorView config={config} selectedItem={currentResult} />
    </>
  );
}
