import { Layer, Stage } from './canvas/konva';
import { frames, frontendContent, WORLD } from './layout';
import { useMemo } from 'react';
import { presentFlows, routeChannels, type RoutedFlow } from './flowPresentation';
import type { Example } from './examples';
import type { Connection, NodeId, Theme } from './model';
import { useCanvasViewport } from './hooks/useCanvasViewport';
import { Architecture } from './canvas/Architecture';
import { FlowLayer } from './canvas/FlowLayer';
import { visibleNodes } from './nodeVisibility';
import { workerOpacity } from './workerEntrance';
import { ViewportControls } from './ViewportControls';

type Props = {
  nodes: NodeId[];
  focus: NodeId[];
  theme: Theme;
  example: Example;
  routed: RoutedFlow[];
  channels?: Connection[];
  progress: number;
  onRun: () => void;
  showResult: boolean;
  bootProgress?: number;
};
/** A pannable, zoomable Konva view with semantic HTML controls and equivalent text. */
export function Diagram({
  nodes,
  focus,
  theme,
  example,
  routed,
  channels,
  progress,
  onRun,
  showResult,
  bootProgress,
}: Props) {
  const viewport = useCanvasViewport();
  const { view, size } = viewport;
  const live = useMemo(() => routeChannels(channels ?? [], nodes), [channels, nodes]);
  const shownNodes = visibleNodes(nodes, routed, progress);
  const presentation = presentFlows(routed, progress, shownNodes, live);
  const phase = presentation.phase;
  const activeNodes =
    progress === 1 ? [] : phase ? [phase.connection.from.node, phase.connection.to.node] : focus;
  return (
    <div className="diagram-shell">
      <div
        ref={viewport.container}
        className="diagram-viewport"
        tabIndex={0}
        role="region"
        aria-label="Architecture canvas. Drag to pan, scroll to zoom. Arrow keys pan; plus and minus zoom; Home resets the view."
        data-animation-state={progress === 1 ? 'complete' : 'running'}
        data-worker-opacity={workerOpacity('runner', bootProgress).toFixed(2)}
        data-evaluator-opacity={workerOpacity('evaluator', bootProgress).toFixed(2)}
        data-visible-nodes={shownNodes.join(',')}
        data-phase={phase?.id ?? 'overview'}
        data-connections={presentation.connections.length}
        data-live-channels={presentation.connections
          .filter((connection) => connection.bidirectional && connection.kind === 'message')
          .map((connection) => connection.id)
          .join(',')}
        data-active-components={activeNodes.join(',')}
        data-active-connection={
          presentation.connections.find((connection) => connection.active)?.id ?? ''
        }
        data-payload={presentation.payload?.text ?? ''}
        data-scale={view.scale.toFixed(3)}
        data-pan-x={view.x.toFixed(1)}
        data-pan-y={view.y.toFixed(1)}
        onKeyDown={(event) => {
          if (event.target !== event.currentTarget) return;
          const actions: Record<string, () => void> = {
            ArrowLeft: () => viewport.pan(40, 0),
            ArrowRight: () => viewport.pan(-40, 0),
            ArrowUp: () => viewport.pan(0, 40),
            ArrowDown: () => viewport.pan(0, -40),
            '+': () => viewport.zoom(1.25),
            '=': () => viewport.zoom(1.25),
            '-': () => viewport.zoom(1 / 1.25),
            Home: viewport.reset,
          };
          const action = actions[event.key];
          if (action) {
            event.preventDefault();
            event.stopPropagation();
            action();
          }
        }}
      >
        <div aria-hidden="true">
          <Stage
            width={size.width}
            height={size.height}
            x={view.x}
            y={view.y}
            scaleX={view.scale}
            scaleY={view.scale}
            draggable
            onWheel={viewport.onWheel}
            onTouchMove={viewport.onTouchMove}
            onTouchEnd={viewport.onTouchEnd}
            onDragMove={(event) => {
              const stage = event.target.getStage();
              if (stage)
                viewport.setView((current) => ({ ...current, x: stage.x(), y: stage.y() }));
            }}
          >
            <Layer>
              <Architecture
                nodes={shownNodes}
                focus={activeNodes}
                theme={theme}
                example={example}
                showResult={showResult}
                bootProgress={bootProgress}
              />
              <FlowLayer presentation={presentation} theme={theme} />
            </Layer>
          </Stage>
        </div>
        <div
          className="diagram-overlay"
          style={{
            width: WORLD.width,
            height: WORLD.height,
            transform: `translate(${view.x}px,${view.y}px) scale(${view.scale})`,
          }}
        >
          <button
            className="run-example"
            style={{
              left: frontendContent.run.x,
              top: frontendContent.run.y,
              width: frontendContent.run.width,
              height: frontendContent.run.height,
            }}
            aria-label="Run current example"
            onClick={onRun}
          >
            Run
          </button>
        </div>
        <div className="sr-only">
          <p>Visible components: {shownNodes.map((id) => frames[id].label).join(', ')}.</p>
          <pre>{example.code}</pre>
          <p aria-live="polite">
            {phase?.label ?? 'Architecture overview'}
            {progress === 1 ? '. Animation complete.' : ''}
          </p>
          {showResult && (
            <p>
              {example.resultKind === 'stdout' ? 'Output' : 'Visualization'}: {example.result}
            </p>
          )}
        </div>
      </div>
      <ViewportControls onZoom={viewport.zoom} onReset={viewport.reset} />
    </div>
  );
}
