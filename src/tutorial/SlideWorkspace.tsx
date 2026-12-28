import { useMemo, useState } from 'react';
import { routeFlows } from './flowPresentation';
import { animationDuration, animationFrame } from './playback';
import { examples } from './examples';
import type { Slide, Theme } from './model';
import { Diagram } from './Diagram';
import { useSlideAnimation } from './hooks/useSlideAnimation';
type Props = { scene: Slide; theme: Theme; replay: number; reduced: boolean };
/** Owns a slide's one-shot animation and current-example execution, without advancing slides. */
export function SlideWorkspace({ scene, theme, replay, reduced }: Props) {
  const [run, setRun] = useState(0);
  const example = examples[scene.example];
  const flows = run ? example.flows : scene.flows;
  const nodes = run ? example.nodes : scene.nodes;
  const routed = useMemo(() => routeFlows(flows, nodes), [flows, nodes]);
  const progress = useSlideAnimation(
    `${scene.id}:${replay}:${run}`,
    animationDuration(routed),
    reduced,
  );
  const frame = animationFrame(routed, progress);
  const entrance = (frame.index + frame.local) / Math.max(1, routed.length);
  const showResult = progress === 1 && (run > 0 || Boolean(scene.showResult));
  return (
    <>
      <Diagram
        nodes={nodes}
        focus={run ? [] : scene.focus}
        theme={theme}
        example={example}
        routed={routed}
        channels={run ? example.channels : scene.channels}
        progress={progress}
        onRun={() => setRun((current) => current + 1)}
        showResult={showResult}
        bootProgress={!run && scene.id === 'runner' ? entrance : undefined}
      />
      <p className="slide-caption" aria-live="polite">
        {run ? example.caption : scene.caption}
      </p>
    </>
  );
}
