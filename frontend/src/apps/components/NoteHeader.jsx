import { Button, Popover, Space, Switch, Tooltip, Typography } from 'antd';
import { BulbOutlined, FullscreenOutlined, QuestionCircleOutlined } from '@ant-design/icons';
import useLanguage from '@/locale/useLanguage';
import { useMonitorContext } from '@/context/monitor';
import { StatusShape, WARNING_MS } from '@/components/infra';

const { Text } = Typography;

// Điều khiển chung ở header: chú thích trạng thái, tự động cập nhật, theme, toàn màn hình.
export default function NoteHeader() {
  const translate = useLanguage();
  const { state, monitorContextAction } = useMonitorContext();
  const { isAuto, isFullScreen, theme } = monitorContextAction;

  const legend = (
    <div style={{ display: 'grid', gap: 6, fontSize: 13 }}>
      {[
        ['online', `${translate('status_online')} (ping < ${WARNING_MS}ms)`],
        ['warning', `${translate('status_warning')} (ping ≥ ${WARNING_MS}ms)`],
        ['offline', `${translate('status_offline')} (${translate('no_ping_response')})`],
        ['unknown', `${translate('status_unknown')} (${translate('not_checked_yet')})`],
      ].map(([s, label]) => (
        <span key={s} style={{ display: 'inline-flex', gap: 8, alignItems: 'center' }}>
          <StatusShape status={s} /> {label}
        </span>
      ))}
    </div>
  );

  return (
    <Space size={6} className="infra-header-tools">
      <Popover content={legend} title={translate('status_legend')} trigger="click" placement="bottomRight">
        <Button type="text" size="small" icon={<QuestionCircleOutlined />} aria-label={translate('status_legend')} />
      </Popover>
      <Tooltip title={translate('auto_refresh')}>
        <span className="infra-header-switch">
          <Text type="secondary" className="infra-hide-sm" style={{ fontSize: 12 }}>
            {translate('auto')}
          </Text>
          <Switch
            size="small"
            checked={state.isAuto}
            onChange={(checked) => (checked ? isAuto.start() : isAuto.stop())}
          />
        </span>
      </Tooltip>
      <Tooltip title={state.theme === 'LIGHT' ? translate('dark') : translate('light')}>
        <Button
          type="text"
          size="small"
          icon={<BulbOutlined />}
          onClick={() => (state.theme === 'LIGHT' ? theme.dark() : theme.light())}
          aria-label="theme"
        />
      </Tooltip>
      <Tooltip title={translate('fullscreen')}>
        <Button
          type="text"
          size="small"
          icon={<FullscreenOutlined />}
          onClick={() => isFullScreen.start()}
          aria-label={translate('fullscreen')}
        />
      </Tooltip>
    </Space>
  );
}
