import { Card, Collapse, Typography, theme } from 'antd';
import { CheckCircleFilled } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { FLAG_ORDER, FLAGS, fmtBytes, fmtDelta, fmtRowsDelta } from '../format';
import { tablePath } from '../paths';

const { Text } = Typography;

/**
 * Cảnh báo dữ liệu tự động (thay cho Check Capacity thủ công):
 * giảm số dòng, tăng đột biến, giảm dung lượng, bảng mới, bảng bị xoá, dung lượng cấp phát chưa dùng.
 */
export default function Anomalies({ tables, dropped }) {
  const translate = useLanguage();
  const { token } = theme.useToken();
  const navigate = useNavigate();

  const detail = (flag, t) => {
    switch (flag) {
      case 'rows_decreased':
        return `${fmtRowsDelta(t.rowsD1)} ${translate('rows_lower')}`;
      case 'spike':
        return `${fmtDelta(t.d1)} / 24h`;
      case 'size_decreased':
        return fmtDelta(t.d1);
      case 'new':
        return fmtBytes(t.usedBytes);
      case 'unused_space':
        return `${fmtBytes(t.totalBytes - t.usedBytes)} ${translate('unused_lower')}`;
      default:
        return '';
    }
  };

  const groups = FLAG_ORDER.map((flag) => ({
    flag,
    list: tables.filter((t) => t.flags.includes(flag)),
  })).filter((g) => g.list.length);

  const items = groups.map((g) => ({
    key: g.flag,
    label: (
      <span className="db-anom-head">
        <span>{translate(FLAGS[g.flag].label)}</span>
        <span className="db-anom-count" style={{ background: g.flag === 'rows_decreased' ? token.colorErrorBg : token.colorFillSecondary }}>
          {g.list.length}
        </span>
      </span>
    ),
    children: (
      <div className="db-anom-list">
        <Text type="secondary" style={{ fontSize: 12 }}>
          {translate(`${FLAGS[g.flag].label}_hint`)}
        </Text>
        {g.list.slice(0, 20).map((t) => (
          <button type="button" key={t.name} className="db-anom-row" onClick={() => navigate(tablePath(t.name))}>
            <span className="infra-ellipsis">{t.name}</span>
            <b className="infra-num">{detail(g.flag, t)}</b>
          </button>
        ))}
        {g.list.length > 20 && <Text type="secondary">+{g.list.length - 20}</Text>}
      </div>
    ),
  }));

  if (dropped?.length) {
    items.push({
      key: 'dropped',
      label: (
        <span className="db-anom-head">
          <span>{translate('db_flag_dropped')}</span>
          <span className="db-anom-count" style={{ background: token.colorErrorBg }}>
            {dropped.length}
          </span>
        </span>
      ),
      children: (
        <div className="db-anom-list">
          <Text type="secondary" style={{ fontSize: 12 }}>
            {translate('db_flag_dropped_hint')}
          </Text>
          {dropped.map((t) => (
            <button type="button" key={t.name} className="db-anom-row" onClick={() => navigate(tablePath(t.name))}>
              <span className="infra-ellipsis">{t.name}</span>
              <b className="infra-num">{fmtBytes(t.usedBytes)}</b>
            </button>
          ))}
        </div>
      ),
    });
  }

  const critical = groups.filter((g) => FLAGS[g.flag].level !== 'info').map((g) => g.flag);
  if (dropped?.length) critical.push('dropped');

  return (
    <Card size="small" className="infra-section" title={translate('data_alerts')}>
      {!items.length ? (
        <div className="plan-ok" style={{ color: token.colorSuccess, background: token.colorSuccessBg }}>
          <CheckCircleFilled /> {translate('no_data_alerts')}
        </div>
      ) : (
        <Collapse size="small" ghost items={items} defaultActiveKey={critical} />
      )}
    </Card>
  );
}
