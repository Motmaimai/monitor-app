import { Group, Image, Text } from '@antv/react-g';

import image from '../../style/images/canvas/window-dialog.png';

export function DialogCanvas({ x, y, title, text }) {
  return (
    <Group>
      <Image x={x} y={y} width={300} height={200} src={image} />
      <Text x={x + 10} y={y + 25} text={title} fontStyle="oblique" />
      <Text x={x + 20} y={y + 70} text={text} textAlign="start" />
    </Group>
  );
}
