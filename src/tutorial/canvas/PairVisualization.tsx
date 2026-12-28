import { Group, Line, Rect, Text } from './konva';
import type { Theme } from '../model';
import { FONT } from './primitives';

/** Fixed pair(1, 2): adjacent head and tail fields, rather than a two-element list. */
export function PairVisualization({ x, y, theme }: { x: number; y: number; theme: Theme }) {
  return (
    <Group x={x} y={y}>
      <Rect width={80} height={25} stroke={theme.accent} strokeWidth={1} />
      <Line points={[40, 0, 40, 25]} stroke={theme.accent} strokeWidth={1} />
      {[1, 2].map((value, index) => (
        <Text
          key={value}
          x={index * 40}
          width={40}
          height={25}
          text={String(value)}
          align="center"
          verticalAlign="middle"
          fontFamily={FONT}
          fontSize={14}
          fill={theme.accent}
        />
      ))}
    </Group>
  );
}
