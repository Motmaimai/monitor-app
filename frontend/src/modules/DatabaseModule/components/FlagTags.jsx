import { Tag, Tooltip } from 'antd';
import useLanguage from '@/locale/useLanguage';
import { FLAG_ORDER, FLAGS } from '../format';

export default function FlagTags({ flags }) {
  const translate = useLanguage();
  if (!flags?.length) return null;
  return (
    <span className="db-flags">
      {FLAG_ORDER.filter((f) => flags.includes(f)).map((f) => (
        <Tooltip key={f} title={translate(`${FLAGS[f].label}_hint`)}>
          <Tag color={FLAGS[f].color} style={{ marginInlineEnd: 4, fontSize: 11 }}>
            {translate(FLAGS[f].label)}
          </Tag>
        </Tooltip>
      ))}
    </span>
  );
}
