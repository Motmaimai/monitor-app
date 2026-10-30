import { Card, Descriptions } from 'antd';

/**
 * Khối thông tin dạng nhãn - giá trị. Các mục không có giá trị sẽ được ẩn
 * (không hiển thị dữ liệu không tồn tại trong hệ thống).
 * items: [{ key, label, value }]
 */
export default function InfoSection({ title, items, extra, column = { xs: 1, sm: 2, xl: 3 } }) {
  const visible = (items || []).filter(
    (i) => i && i.value !== undefined && i.value !== null && i.value !== '' && i.value !== false
  );
  return (
    <Card size="small" title={title} extra={extra} className="infra-section">
      {visible.length ? (
        <Descriptions
          size="small"
          column={column}
          items={visible.map((i) => ({ key: i.key || i.label, label: i.label, children: i.value }))}
        />
      ) : (
        <span className="infra-muted">—</span>
      )}
    </Card>
  );
}
