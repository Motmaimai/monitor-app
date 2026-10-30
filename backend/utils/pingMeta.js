// Bổ sung thời điểm kiểm tra vào kết quả ping trước khi lưu vào trường `ping` (kiểu Object).
// Chỉ thêm khoá mới (checkedAt, lastAliveAt), các khoá cũ của thư viện ping giữ nguyên.
//  - checkedAt: lần ping gần nhất
//  - lastAliveAt: lần gần nhất thiết bị phản hồi ("Last seen")
const withPingMeta = (data, prev) => {
  const now = new Date();
  const lastAliveAt = data && data.alive ? now : (prev && prev.lastAliveAt) || null;
  return Object.assign({}, data, { checkedAt: now, lastAliveAt });
};

module.exports = { withPingMeta };
