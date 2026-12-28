import { Circle, Ellipse, Group, Line, Rect, Text } from './konva';
import type { Theme } from '../model';
import type { Frame } from '../geometry';
export const FONT = 'monospace';
export function FrameBox({
  frame,
  active,
  theme,
  container = false,
}: {
  frame: Frame;
  active: boolean;
  theme: Theme;
  container?: boolean;
}) {
  const color = active ? theme.accent : theme.line;
  return (
    <Group x={frame.x} y={frame.y} listening={false}>
      <Text
        text={frame.label}
        y={-24}
        fontSize={15}
        fontFamily={FONT}
        fill={active ? theme.accent : theme.text}
      />
      <Rect
        width={frame.width}
        height={frame.height}
        cornerRadius={3}
        stroke={color}
        strokeWidth={active ? 1.6 : 1}
        fill={theme.background}
      />
      {!container && (
        <Text
          text={frame.sub ?? ''}
          x={14}
          y={19}
          width={frame.width - 28}
          fontSize={13}
          fontFamily={FONT}
          fill={theme.muted}
        />
      )}
    </Group>
  );
}
export function InternetBadge({
  frame,
  active,
  theme,
}: {
  frame: Frame;
  active: boolean;
  theme: Theme;
}) {
  const color = active ? theme.accent : theme.line;
  return (
    <Group x={frame.x} y={frame.y} listening={false}>
      <Rect
        width={frame.width}
        height={frame.height}
        stroke={color}
        strokeWidth={active ? 1.6 : 1}
        cornerRadius={3}
        fill={theme.background}
      />
      <Circle x={27} y={frame.height / 2} radius={10} stroke={color} strokeWidth={1} />
      <Ellipse
        x={27}
        y={frame.height / 2}
        radiusX={4}
        radiusY={10}
        stroke={color}
        strokeWidth={1}
      />
      <Line points={[17, frame.height / 2, 37, frame.height / 2]} stroke={color} strokeWidth={1} />
      <Text
        x={48}
        y={frame.height / 2 - 7}
        text={frame.label}
        fontSize={14}
        fontFamily={FONT}
        fill={active ? theme.accent : theme.text}
      />
    </Group>
  );
}
export function PairDisplay({ theme }: { theme: Theme }) {
  return (
    <Group x={250} y={418} listening={false}>
      <Circle radius={8} stroke={theme.line} />
      <Circle x={32} radius={8} stroke={theme.line} />
      <Circle radius={2} fill={theme.text} />
      <Circle x={32} radius={2} fill={theme.text} />
      <Line points={[8, 0, 24, 0]} stroke={theme.line} />
    </Group>
  );
}
