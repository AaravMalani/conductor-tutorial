import { useState } from 'react';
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
  const progress = useSlideAnimation(`${scene.id}:${replay}:${run}`, flows.length, reduced);
  const showResult = progress === 1 && (run > 0 || Boolean(scene.showResult));
  return (
    <>
      <Diagram
        nodes={run ? example.nodes : scene.nodes}
        focus={run ? [] : scene.focus}
        theme={theme}
        example={example}
        flows={flows}
        progress={progress}
        onRun={() => setRun((current) => current + 1)}
        showResult={showResult}
        bootProgress={!run && scene.id === 'runner' ? progress : undefined}
      />
      <p className="slide-caption" aria-live="polite">
        {run ? example.caption : scene.caption}
      </p>
    </>
  );
}
