import { Circle, Ellipse, Group, Line, Rect, Text } from './konva';
import { contentBounds, labelBounds, type Frame } from '../layout';
import type { Theme } from '../model';
export const FONT = 'IBM Plex Mono';
export function FrameBox({
  frame,
  active,
  idle = false,
  theme,
}: {
  frame: Frame;
  active: boolean;
  idle?: boolean;
  theme: Theme;
}) {
  const label = labelBounds(frame),
    content = contentBounds(frame);
  return (
    <Group listening={false}>
      <Rect
        x={frame.x}
        y={frame.y}
        width={frame.width}
        height={frame.height}
        cornerRadius={3}
        stroke={active ? theme.accent : theme.line}
        strokeWidth={active ? 1.6 : 1}
        fill={theme.background}
      />
      <Text
        {...label}
        text={frame.label}
        fontSize={14}
        verticalAlign="middle"
        fontFamily={FONT}
        fill={active ? theme.accent : idle ? theme.muted : theme.text}
      />
      {frame.sub && (
        <Text {...content} text={frame.sub} fontSize={12} fontFamily={FONT} fill={theme.muted} />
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
    <Group listening={false}>
      <Rect
        x={frame.x}
        y={frame.y}
        width={frame.width}
        height={frame.height}
        stroke={color}
        strokeWidth={active ? 1.6 : 1}
        cornerRadius={3}
        fill={theme.background}
      />
      <Group x={frame.x + 27} y={frame.y + frame.height / 2}>
        <Circle radius={10} stroke={color} strokeWidth={1} />
        <Ellipse radiusX={4} radiusY={10} stroke={color} strokeWidth={1} />
        <Line points={[-10, 0, 10, 0]} stroke={color} strokeWidth={1} />
      </Group>
      <Text
        {...labelBounds(frame)}
        text={frame.label}
        fontSize={14}
        verticalAlign="middle"
        fontFamily={FONT}
        fill={active ? theme.accent : theme.text}
      />
    </Group>
  );
}
