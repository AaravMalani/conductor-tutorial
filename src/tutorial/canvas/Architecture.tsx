import { Group, Text } from './konva';
import { frames, frontendContent, visualizationContent, runeContent } from '../layout';
import type { Example } from '../examples';
import type { NodeId, Theme } from '../model';
import { workerOpacity } from '../workerEntrance';
import { RuneVisualization } from './RuneVisualization';
import { PairVisualization } from './PairVisualization';
import { FONT, FrameBox, InternetBadge } from './primitives';
type Props = {
  nodes: NodeId[];
  focus: NodeId[];
  theme: Theme;
  example: Example;
  showResult: boolean;
  bootProgress?: number;
};
/** Box contents, labels and the HTML Run control share the same validated layout. */
export function Architecture({ nodes, focus, theme, example, showResult, bootProgress }: Props) {
  return (
    <Group listening={false}>
      {nodes.map((id) => {
        const frame = frames[id];
        const opacity =
          id === 'runner' || frame.parent === 'runner' ? workerOpacity(id, bootProgress) : 1;
        return (
          <Group key={id} opacity={opacity}>
            {frame.badge ? (
              <InternetBadge frame={frame} active={focus.includes(id)} theme={theme} />
            ) : (
              <FrameBox
                frame={frame}
                active={focus.includes(id)}
                idle={Boolean(frame.plugin) && !focus.includes(id)}
                theme={theme}
              />
            )}
            {id === 'hostPlugin' && showResult && example.visualization === 'pair' && (
              <PairVisualization
                x={visualizationContent.x}
                y={visualizationContent.y}
                theme={focus.includes(id) ? theme : { ...theme, accent: theme.muted }}
              />
            )}
            {id === 'runeTab' && showResult && example.visualization === 'rune' && (
              <RuneVisualization bounds={runeContent} theme={theme} />
            )}
          </Group>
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
