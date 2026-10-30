import { Switch, Tabs } from 'antd';
import { useDispatch } from 'react-redux';
import useLanguage from '@/locale/useLanguage';
import { monitor } from '@/redux/monitor/actions';
import CardPing from '@/components/CardPing';
import NvrInfo from '@/components/NvrInfo';
import { DeviceLocation, InfoSection } from '@/components/infra';
import './style.css';

// Trang chi tiết NVR chia tab: thiết bị & kênh camera (ISAPI), kết nối, vị trí.
export default function MonitorNvrItem({ config, selectedItem }) {
  const translate = useLanguage();
  const dispatch = useDispatch();
  const { entity } = config;

  const items = [
    { key: 'channels', label: translate('tab_device_channels'), children: <NvrInfo ip4={selectedItem.ip4} /> },
    {
      key: 'connectivity',
      label: translate('tab_connectivity'),
      children: (
        <div className="infra-grid-2">
          <InfoSection
            title={translate('information')}
            column={1}
            items={[
              { label: translate('nvr_title'), value: selectedItem?.title },
              { label: translate('nvr_ip4'), value: selectedItem?.ip4 },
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
      ),
    },
    { key: 'location', label: translate('location'), children: <DeviceLocation device={selectedItem} /> },
  ];

  return <Tabs className="infra-detail-tabs" items={items} />;
}
