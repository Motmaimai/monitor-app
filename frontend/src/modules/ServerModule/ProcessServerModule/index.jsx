import { MonitorLayout } from '@/layout';
import ProcessTable from './ProcessTable';

export default function MonitorServerModule({ config }) {
  return (
    <MonitorLayout>
      <div>
        <ProcessTable config={config} />
      </div>
    </MonitorLayout>
  );
}
