import { Arrow, Circle, Group, Rect, Text } from './konva';
import type { Flow, Point, Theme } from '../model';
import { FONT } from './primitives';
/** Interpolates by path length so packets keep a steady speed around corners. */
function pointOnPath(points: number[], progress: number): Point {
  const lengths: number[] = [];
  let total = 0;
  for (let i = 2; i < points.length; i += 2) {
    const length = Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
    lengths.push(length);
    total += length;
  }
  let remaining = total * progress;
  for (let i = 0; i < lengths.length; i++) {
    const length = lengths[i];
    if (remaining <= length) {
      const part = length ? remaining / length : 0;
      return {
        x: points[i * 2] + (points[i * 2 + 2] - points[i * 2]) * part,
        y: points[i * 2 + 1] + (points[i * 2 + 3] - points[i * 2 + 1]) * part,
      };
    }
    remaining -= length;
  }
  return { x: points.at(-2)!, y: points.at(-1)! };
}
export function FlowLayer({
  flows,
  progress,
  theme,
}: {
  flows: Flow[];
  progress: number;
  theme: Theme;
}) {
  const index = Math.min(flows.length - 1, Math.floor(progress * flows.length));
  const phase = flows[index];
  if (!phase) return null;
  const point = pointOnPath(phase.points, progress === 1 ? 1 : progress * flows.length - index);
  return (
    <Group listening={false}>
      {flows.slice(0, index + 1).map((flow, i) => (
        <Arrow
          key={flow.id}
          points={flow.points}
          stroke={i === index ? theme.accent : theme.line}
          fill={i === index ? theme.accent : theme.line}
          strokeWidth={1}
          pointerLength={7}
          pointerWidth={7}
          tension={0}
          dash={flow.kind === 'fetch' ? [5, 5] : flow.kind === 'register' ? [2, 4] : undefined}
          opacity={i === index ? 1 : 0.5}
        />
      ))}
      {progress < 1 && <Circle x={point.x} y={point.y} radius={4} fill={theme.accent} />}
      <Rect x={65} y={20} width={620} height={38} fill={theme.background} />
      <Text x={65} y={30} text={phase.label} fontFamily={FONT} fontSize={14} fill={theme.accent} />
    </Group>
  );
}
