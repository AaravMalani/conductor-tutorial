import { Arrow, Circle, Group, Rect, Text } from './konva';
import type { FlowPresentation } from '../flowPresentation';
import type { Theme } from '../model';
import { pathCrossings } from '../pathGeometry';
import { FONT } from './primitives';
export function FlowLayer({
  presentation,
  theme,
}: {
  presentation: FlowPresentation;
  theme: Theme;
}) {
  return (
    <Group listening={false}>
      {presentation.connections.map((connection, index) => (
        <Group key={connection.id}>
          {presentation.connections
            .slice(0, index)
            .flatMap((previous) => pathCrossings(connection.points, previous.points))
            .map((point, crossing) => (
              <Circle key={crossing} x={point.x} y={point.y} radius={3} fill={theme.background} />
            ))}
          <Arrow
            points={connection.points}
            stroke={connection.active ? theme.accent : theme.line}
            fill={connection.active ? theme.accent : theme.line}
            strokeWidth={1}
            pointerLength={7}
            pointerWidth={7}
            pointerAtBeginning={connection.bidirectional}
            pointerAtEnding
            dash={
              connection.kind === 'fetch'
                ? [5, 5]
                : connection.kind === 'register'
                  ? [2, 4]
                  : undefined
            }
            opacity={connection.active ? 1 : 0.55}
          />
        </Group>
      ))}
      {presentation.payload && (
        <Group x={presentation.payload.x} y={presentation.payload.y}>
          <Rect
            width={presentation.payload.width}
            height={presentation.payload.height}
            fill={theme.background}
          />
          <Text
            text={presentation.payload.text}
            width={presentation.payload.width}
            height={presentation.payload.height}
            align="center"
            verticalAlign="middle"
            fontFamily={FONT}
            fontSize={12}
            fill={theme.accent}
          />
        </Group>
      )}
    </Group>
  );
}
