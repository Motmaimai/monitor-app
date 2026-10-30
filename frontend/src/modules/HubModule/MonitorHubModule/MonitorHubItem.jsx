import { Alert, Switch, Tabs } from 'antd';
import { useDispatch } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import CardPing from '@/components/CardPing';
import { DeviceLocation, InfoSection } from '@/components/infra';
import './style.css';

// Hub được quản lý như thiết bị mạng chỉ giám sát bằng ping (model chỉ có IP, tên, bộ phận):
// không hiển thị thông số kỹ thuật mà hệ thống không thu thập.
export default function MonitorHubItem({ config, selectedItem }) {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { entity } = config;

  const items = [
    {
      key: 'connectivity',
      label: translate('tab_connectivity'),
      children: (
        <div className="infra-stack">
          <Alert type="info" showIcon message={translate('hub_ping_only_note')} />
          <div className="infra-grid-2">
            <InfoSection
              title={translate('information')}
              column={1}
              items={[
                { label: translate('hub_title'), value: selectedItem?.title },
                { label: translate('hub_ip4'), value: selectedItem?.ip4 },
                { label: translate('part'), value: selectedItem?.part?.name },
                {
                  label: translate('is_report'),
                  value: (
                    <Switch
                      size="small"
                      defaultChecked={selectedItem?.isReport}
                      onChange={(checked) =>
                        dispatch(monitor.update({ entity, id: selectedItem?._id, jsonData: { isReport: checked } }))
                      }
                    />
                  ),
                },
              ]}
            />
            <CardPing ip4={selectedItem.ip4} />
          </div>
        </div>
      ),
    },
    { key: 'location', label: translate('location'), children: <DeviceLocation device={selectedItem} /> },
  ];

  return <Tabs className="infra-detail-tabs" items={items} />;
}
