import { Group, Text } from './konva';
import { frames, frontendContent } from '../layout';
import type { Example } from '../examples';
import type { NodeId, Theme } from '../model';
import { FONT, FrameBox, InternetBadge } from './primitives';
type Props = {
  nodes: NodeId[];
  focus: NodeId[];
  theme: Theme;
  example: Example;
  showResult: boolean;
};
/** Box contents, labels and the HTML Run control share the same validated layout. */
export function Architecture({ nodes, focus, theme, example, showResult }: Props) {
  return (
    <Group listening={false}>
      {nodes.map((id) => {
        const original = frames[id];
        const frame =
          id === 'hostPlugin' && showResult && example.resultKind === 'visualization'
            ? { ...original, sub: example.result }
            : original;
        return frame.badge ? (
          <InternetBadge key={id} frame={frame} active={focus.includes(id)} theme={theme} />
        ) : (
          <FrameBox key={id} frame={frame} active={focus.includes(id)} theme={theme} />
        );
      })}
      <Text
        {...frontendContent.code}
        text={example.code}
        lineHeight={1.7}
        fontFamily={FONT}
        fontSize={15}
        fill={theme.text}
      />
      <Text
        {...frontendContent.output}
        text={
          showResult && example.resultKind === 'stdout' ? `output: ${example.result}` : 'output:'
        }
        fontFamily={FONT}
        fontSize={14}
        fill={showResult && example.resultKind === 'stdout' ? theme.accent : theme.muted}
      />
    </Group>
  );
}
