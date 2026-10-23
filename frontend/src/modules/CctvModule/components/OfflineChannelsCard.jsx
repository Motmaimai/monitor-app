import { formatDatetime, formatDuration, severityOf } from '@/utils/helpers';
import { Card, Tag, Tooltip } from 'antd';

const SEVERITY_LABEL = { critical: '> 24 giờ', warning: '> 1 giờ', minor: 'Mới' };
const SEVERITY_COLOR = { critical: 'red', warning: 'orange', minor: 'gold' };

/**
 * Danh sách "Cần xử lý": kênh đang offline, xếp theo thời gian offline lâu nhất trước.
 * Thời điểm bắt đầu offline = `updated` (lần chuyển trạng thái cuối).
 */
export function OfflineChannelsCard({ offlineChannels = [], nvrNameByIp = {}, onSelectNvr }) {
  const items = [...offlineChannels].sort((a, b) => new Date(a.updated) - new Date(b.updated));

  return (
    <Card
      title={
        <span>
          Cần xử lý{' '}
          {items.length > 0 && (
            <Tag color="red" style={{ marginLeft: 6 }}>
              {items.length} kênh offline
            </Tag>
          )}
        </span>
      }
      bodyStyle={{ paddingTop: 8, paddingBottom: 8 }}
    >
      {items.length === 0 ? (
        <div className="empty-ok">
          <div className="big">✓</div>
          Tất cả camera đang hoạt động
        </div>
      ) : (
        <div className="alert-list">
          {items.map((it) => {
            const sev = severityOf(it.updated);
            const nvrName = nvrNameByIp[it.nvrIp] || it.nvrIp;
            return (
              <div className="alert-item" key={it._id || `${it.nvrIp}-${it.channelId}`}>
                <span className={`alert-bar ${sev}`} />
                <div className="alert-main">
                  <div className="alert-title">
                    <span>
                      {it.channelName}{' '}
                      <Tag color={SEVERITY_COLOR[sev]} style={{ fontWeight: 400 }}>
                        {SEVERITY_LABEL[sev]}
                      </Tag>
                    </span>
                    <Tooltip title={`Offline từ ${formatDatetime(it.updated)}`}>
                      <span className={`alert-dur ${sev}`}>{formatDuration(it.updated)}</span>
                    </Tooltip>
                  </div>
                  <div className="alert-meta">
                    {it.channelIp} · Kênh {it.channelId} ·{' '}
                    <a onClick={() => onSelectNvr?.(it.nvrIp)}>{nvrName}</a>
                    {' · từ '}
                    {formatDatetime(it.updated)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </Card>
  );
}
