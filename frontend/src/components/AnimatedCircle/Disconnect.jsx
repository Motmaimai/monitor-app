import React, { useState, useEffect } from 'react';
import { Group, Circle, Text, HTML } from '@antv/react-g';
import { useSpring, animated } from 'react-spring';

const AnimatedCircle = animated(Circle);

const CircleDisconnect = ({ cx, cy, r, handClick }) => {
  const [currentColor, setCurrentColor] = useState('blue');
  // Define the animation properties using react-spring
  const { fill } = useSpring({
    fill: currentColor,
    from: { fill: currentColor },
    to: async (next) => {
      // eslint-disable-next-line no-constant-condition
      while (true) {
        await next({ fill: getRandomColor() });
      }
    },
    config: { duration: 100 },
    reset: true,
  });

  // Generate a random color
  const getRandomColor = () => {
    const colors = ['#ed1b24', '#de9295'];
    return colors[Math.floor(Math.random() * colors.length)];
  };

  // Update the current color when component mounts
  useEffect(() => {
    setCurrentColor(getRandomColor());
  }, []);

  return (
    <Group>
      <AnimatedCircle
        onClick={handClick}
        cx={cx}
        cy={cy}
        r={r}
        fill={fill}
        stroke="black"
        strokeWidth={2}
        cursor="pointer"
      />
    </Group>
  );
};

export default CircleDisconnect;
