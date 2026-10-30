import { Card, Segmented, Typography, theme } from 'antd';
import { useNavigate } from 'react-router-dom';
import useLanguage from '@/locale/useLanguage';
import { EmptyState } from '@/components/infra';
import { tablePath } from '../paths';

const { Text } = Typography;

/**
 * Danh sách xếp hạng bảng có thanh tỉ lệ (dùng cho "Tăng nhanh nhất" và "Lớn nhất").
 * items: [{ name, value, label, sub }] ; value dùng để vẽ thanh tương đối
 */
export default function TableRank({ title, items, extra, footer, emptyText }) {
  const { token } = theme.useToken();
  const navigate = useNavigate();
  const max = Math.max(1, ...items.map((i) => Math.abs(i.value || 0)));
  return (
    <Card size="small" className="infra-section" title={title} extra={extra}>
      {!items.length ? (
        <EmptyState description={emptyText} />
      ) : (
        <div className="db-rank">
          {items.map((i, idx) => (
            <button type="button" key={i.name} className="db-rank-row" onClick={() => navigate(tablePath(i.name))}>
              <span className="db-rank-idx" style={{ color: token.colorTextQuaternary }}>
                {idx + 1}
              </span>
              <span className="db-rank-body">
                <span className="db-rank-top">
                  <span className="db-rank-name">{i.name}</span>
                  <b className="infra-num" style={{ color: i.color }}>
                    {i.label}
                  </b>
                </span>
                <span className="db-rank-bar" style={{ background: token.colorFillTertiary }}>
                  <span style={{ width: `${(Math.abs(i.value || 0) / max) * 100}%`, background: i.color || token.colorPrimary }} />
                </span>
                {i.sub && (
                  <Text type="secondary" style={{ fontSize: 11 }}>
                    {i.sub}
                  </Text>
                )}
              </span>
            </button>
          ))}
        </div>
      )}
      {footer && (
        <Text type="secondary" style={{ fontSize: 12, display: 'block', marginTop: 8 }}>
          {footer}
        </Text>
      )}
    </Card>
  );
}

export function PeriodSwitch({ value, onChange }) {
  const translate = useLanguage();
  return (
    <Segmented
      size="small"
      value={value}
      onChange={onChange}
      options={[
        { value: 'd1', label: '24h' },
        { value: 'd7', label: translate('days_7') },
        { value: 'd30', label: translate('days_30') },
      ]}
    />
  );
}
