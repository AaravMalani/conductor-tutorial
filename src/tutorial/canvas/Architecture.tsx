import { Group, Line, Text } from './konva';
import { frames } from '../geometry';
import type { Example } from '../examples';
import type { NodeId, Theme } from '../model';
import { FONT, FrameBox, InternetBadge, PairDisplay } from './primitives';

type Props = {
  nodes: NodeId[];
  focus: NodeId[];
  theme: Theme;
  example: Example;
  showResult: boolean;
};
/** Draws structure only; animation and viewport state belong to separate units. */
export function Architecture({ nodes, focus, theme, example, showResult }: Props) {
  const has = (id: NodeId) => nodes.includes(id);
  return (
    <Group listening={false}>
      {nodes.map((id) => {
        const frame =
          id === 'frontend' && has('hostLoader') ? { ...frames[id], height: 350 } : frames[id];
        return frame.badge ? (
          <InternetBadge key={id} frame={frame} active={focus.includes(id)} theme={theme} />
        ) : (
          <FrameBox
            key={id}
            frame={frame}
            active={focus.includes(id)}
            theme={theme}
            container={id === 'frontend' || id === 'runner'}
          />
        );
      })}
      <Text
        x={85}
        y={237}
        width={280}
        text={example.code}
        lineHeight={1.8}
        fontFamily={FONT}
        fontSize={15}
        fill={theme.text}
      />
      <Text
        x={85}
        y={350}
        text={showResult ? `output: ${example.result}` : 'output:'}
        fontFamily={FONT}
        fontSize={14}
        fill={showResult ? theme.accent : theme.muted}
      />
      {has('hostBridge') && has('runnerBridge') && (
        <>
          <Line points={[215, 454, 695, 454]} stroke={theme.line} strokeWidth={1} />
          <Text
            x={405}
            y={461}
            text="Conduit ↔ Conduit"
            fontFamily={FONT}
            fontSize={12}
            fill={theme.muted}
          />
        </>
      )}
      {has('module') && (
        <Line points={[815, 290, 815, 342, 860, 342]} stroke={theme.line} strokeWidth={1} />
      )}
      {showResult &&
        has('hostPlugin') &&
        (example.result === '♡' ? (
          <Text text="♡" x={275} y={407} fontFamily={FONT} fontSize={24} fill={theme.text} />
        ) : example.result === '1 → 2' ? (
          <PairDisplay theme={theme} />
        ) : null)}
    </Group>
  );
}
