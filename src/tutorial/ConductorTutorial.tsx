import { useEffect, useId, useRef, useState } from 'react';
import { scenes } from './scenes';
import { themes } from './model';
import { SlideNavigation } from './SlideNavigation';
import { SlideWorkspace } from './SlideWorkspace';
import { InfoPanel } from './InfoPanel';
import { useReducedMotion } from './hooks/useReducedMotion';

export interface ConductorTutorialProps {
  /** Adds a class to the tutorial root. Styles remain scoped to .conductor-tutorial. */
  className?: string;
  /** Zero-based initial slide, clamped to the available range. Non-finite values use zero. */
  initialStep?: number;
}
/** An embeddable, browser-only architecture tour. Simulates connections without executing Python. */
export function ConductorTutorial({ className = '', initialStep = 0 }: ConductorTutorialProps) {
  const [index, setIndex] = useState(() =>
    Number.isFinite(initialStep)
      ? Math.max(0, Math.min(scenes.length - 1, Math.floor(initialStep)))
      : 0,
  );
  const [dark, setDark] = useState(false);
  const [infoOpen, setInfoOpen] = useState(false);
  const [replay, setReplay] = useState(0);
  const { reduced, setReduced } = useReducedMotion();
  const [fontState, setFontState] = useState<'loading' | 'ready' | 'error'>('loading');
  useEffect(() => {
    let active = true;
    document.fonts.load('14px "IBM Plex Mono"').then(
      () => {
        if (active) setFontState('ready');
      },
      () => {
        if (active) setFontState('error');
      },
    );
    return () => {
      active = false;
    };
  }, []);
  const infoId = useId();
  const root = useRef<HTMLDivElement>(null);
  const scene = scenes[index];
  const go = (target: number) => {
    setIndex(Math.max(0, Math.min(scenes.length - 1, target)));
    setReplay(0);
  };
  const closeInfo = () => {
    setInfoOpen(false);
    root.current?.querySelector<HTMLButtonElement>('[aria-label="Information"]')?.focus();
  };
  if (fontState !== 'ready')
    return (
      <div
        className={`conductor-tutorial ${className}`}
        role={fontState === 'error' ? 'alert' : 'status'}
      >
        {fontState === 'error'
          ? 'Could not load the diagram font. Reload to retry.'
          : 'Loading diagram…'}
      </div>
    );
  return (
    <div
      ref={root}
      className={`conductor-tutorial ${dark ? 'dark' : ''} ${className}`}
      tabIndex={0}
      onKeyDown={(event) => {
        if (event.key === 'Escape' && infoOpen) {
          closeInfo();
          return;
        }
        if (event.target !== event.currentTarget) return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          go(index + 1);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          go(index - 1);
        }
      }}
    >
      <SlideNavigation
        index={index}
        total={scenes.length}
        dark={dark}
        onPrevious={() => go(index - 1)}
        onNext={() => go(index + 1)}
        onReplay={() => setReplay((current) => current + 1)}
        onInfo={() => setInfoOpen(!infoOpen)}
        onTheme={() => setDark(!dark)}
        infoOpen={infoOpen}
        infoId={infoId}
      />
      <main aria-label={scene.title}>
        <h1 className="sr-only">Conductor architecture tutorial</h1>
        {scene.id === 'intro' ? (
          <section className="tour-intro">
            <h2>{scene.title}</h2>
            <p>How does a browser run Python and open a visualization?</p>
            <p>
              Follow the frontend, a separate Worker, and the components they load: an evaluator,
              plugins, and modules.
            </p>
            <p className="slide-caption">{scene.caption}</p>
          </section>
        ) : (
          <SlideWorkspace
            key={scene.id}
            scene={scene}
            theme={dark ? themes.dark : themes.light}
            replay={replay}
            reduced={reduced}
          />
        )}
      </main>
      {infoOpen && (
        <InfoPanel
          id={infoId}
          scene={scene}
          reduced={reduced}
          onReducedChange={setReduced}
          onClose={closeInfo}
          slides={scenes}
          onSelect={(id) => {
            const next = scenes.findIndex((item) => item.id === id);
            if (next >= 0) go(next);
          }}
        />
      )}
    </div>
  );
}
