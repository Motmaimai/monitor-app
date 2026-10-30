import { theme } from 'antd';

/** Đường xu hướng nhỏ trong bảng (30 ngày). values có thể chứa null. */
export default function Sparkline({ values, width = 96, height = 24 }) {
  const { token } = theme.useToken();
  const v = (values || []).map((x) => (x == null ? null : x));
  const nums = v.filter((x) => x != null);
  if (nums.length < 2) return <span style={{ color: token.colorTextQuaternary }}>—</span>;
  const min = Math.min(...nums);
  const max = Math.max(...nums);
  const span = max - min || 1;
  let d = '';
  let pen = false;
  v.forEach((val, i) => {
    if (val == null) {
      pen = false;
      return;
    }
    const px = (i / (v.length - 1)) * width;
    const py = height - 2 - ((val - min) / span) * (height - 4);
    d += `${pen ? 'L' : 'M'}${px.toFixed(1)},${py.toFixed(1)}`;
    pen = true;
  });
  const up = nums[nums.length - 1] >= nums[0];
  return (
    <svg width={width} height={height} style={{ display: 'block' }} aria-hidden>
      <path d={d} fill="none" stroke={up ? token.colorPrimary : token.colorError} strokeWidth="1.5" />
    </svg>
  );
}
