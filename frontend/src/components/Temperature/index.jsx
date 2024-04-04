import { Group, Image, Text } from '@antv/react-g';
import './style.css';

import image_1 from '../../style/images/temperature/case-1.png';
import image_2 from '../../style/images/temperature/case-2.png';
import image_3 from '../../style/images/temperature/case-3.png';
import { stringConnect } from '@/utils/helpers';

export function Temperature({ x, y, temperature }) {
  return (
    <Group>
      <Image
        x={x}
        y={y}
        width={40}
        height={60}
        src={temperature == 0 ? image_1 : temperature < 27 ? image_2 : image_3}
      />
      <Text x={x + 45} y={y + 55} text={stringConnect(temperature)} />
    </Group>
  );
}
