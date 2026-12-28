import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleHelp,
  GitBranch,
  Moon,
  Pause,
  Play,
  RotateCcw,
  Sun,
  Waves,
} from 'lucide-react';
import { chapters, references, scenes } from './scenes';
import { Diagram } from './Diagram';

export interface ConductorTutorialProps {
  /** Optional CSS class on the tutorial root. Styles are scoped under .conductor-tutorial. */
  className?: string;
  /** First scene to display, clamped to the tutorial's scene range. Defaults to zero. */
  initialStep?: number;
}
/** A self-contained, simulated Conductor architecture tour. It needs no router, server, or remote evaluator. */
export function ConductorTutorial({ className = '', initialStep = 0 }: ConductorTutorialProps) {
  const [step, setStep] = useState(() =>
    Number.isFinite(initialStep)
      ? Math.max(0, Math.min(scenes.length - 1, Math.floor(initialStep)))
      : 0,
  );
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const [replay, setReplay] = useState(0);
  const [dark, setDark] = useState(false);
  const [motion, setMotion] = useState(
    () => !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
  );
  const root = useRef<HTMLDivElement>(null);
  const scene = scenes[step];
  const go = (target: number) => {
    setStep(Math.max(0, Math.min(scenes.length - 1, target)));
    setPlaying(false);
  };
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      if (step >= scenes.length - 1) {
        setPlaying(false);
        return;
      }
      setStep(step + 1);
    }, 7000 / speed);
    return () => window.clearTimeout(timer);
  }, [playing, step, speed, replay]);
  const togglePlayback = () => {
    if (!playing && step === scenes.length - 1) setStep(0);
    setPlaying(!playing);
  };
  return (
    <div
      ref={root}
      className={`conductor-tutorial ${dark ? 'dark' : ''} ${motion ? '' : 'reduce-motion'} ${className}`}
      style={{ '--packet-duration': `${2.6 / speed}s` } as React.CSSProperties}
      onKeyDown={(event) => {
        const element = event.target as HTMLElement;
        if (element.closest('button,a,select,input,summary,textarea')) return;
        if (event.key === 'ArrowRight') {
          event.preventDefault();
          go(step + 1);
        }
        if (event.key === 'ArrowLeft') {
          event.preventDefault();
          go(step - 1);
        }
        if (event.code === 'Space') {
          event.preventDefault();
          togglePlayback();
        }
      }}
    >
      <a className="skip-link" href="#tour-content">
        Skip to interactive tour
      </a>
      <header className="site-header">
        <a href="https://github.com/source-academy" className="brand">
          <span className="brand-mark">
            <GitBranch size={19} />
          </span>
          <span>
            source<span className="brand-light">academy</span>
            <small>COMMUNITY FIELD GUIDE</small>
          </span>
        </a>
        <div className="header-actions">
          <a href="https://github.com/AaravMalani/conductor-tutorial" className="source-link">
            View source <ArrowUpRight size={14} />
          </a>
          <span className="divider" />
          <button
            className="icon-button"
            aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
            onClick={() => setDark(!dark)}
          >
            {dark ? <Sun size={18} /> : <Moon size={18} />}
          </button>
        </div>
      </header>
      <main className="page-shell">
        <div className="intro">
          <div>
            <p className="eyebrow">
              <span /> UNDER THE HOOD / 01
            </p>
            <h1>
              Inside <span>Conductor.</span>
            </h1>
            <p className="intro-copy">
              From a click on Run to a world of possibilities.
              <br />
              Follow the connections that make Source Academy work.
            </p>
          </div>
          <div className="intro-aside">
            <span className="tour-badge">
              <Waves size={14} /> An interactive architecture tour
            </span>
            <p>
              4 chapters <span>·</span> 18 steps <span>·</span> Your pace
            </p>
          </div>
        </div>
        <div className="tour-layout">
          <aside className="chapter-nav" aria-label="Chapters">
            <p className="nav-label">THE JOURNEY</p>
            {chapters.map((chapter, index) => (
              <button
                key={chapter.title}
                className={`chapter ${scene.chapter === index ? 'selected' : ''}`}
                aria-current={scene.chapter === index ? 'step' : undefined}
                onClick={() => go(chapter.start)}
              >
                <span className="chapter-number">
                  {scene.chapter > index ? <Check size={14} /> : String(index + 1).padStart(2, '0')}
                </span>
                <span>
                  <strong>{chapter.title}</strong>
                  <small>{chapter.subtitle}</small>
                </span>
                {scene.chapter === index && <span className="chapter-dot" />}
              </button>
            ))}
            <div className="sidebar-note">
              <CircleHelp size={18} />
              <p>
                No interpreter knowledge needed.
                <br />
                <span>Just a little curiosity.</span>
              </p>
            </div>
            <a
              className="reading-link"
              href="https://github.com/source-academy/conductor/blob/main/docs/development.md"
            >
              <BookOpen size={15} /> Read the documentation <ArrowUpRight size={13} />
            </a>
          </aside>
          <section
            id="tour-content"
            className="tour-panel"
            tabIndex={0}
            aria-label="Interactive architecture tour"
          >
            <div className="panel-header">
              <span>
                <span className="status-dot" /> LIVE DIAGRAM{' '}
                <span className="concept-label">/ conceptual simulation</span>
              </span>
              <button
                className={`motion-toggle ${motion ? '' : 'motion-off'}`}
                aria-pressed={!motion}
                onClick={() => setMotion(!motion)}
              >
                <Waves size={14} />
                {motion ? 'Motion on' : 'Reduced motion'}
              </button>
            </div>
            <p className="mobile-diagram-hint">Scroll the diagram to follow the runner →</p>
            <Diagram
              scene={scene}
              step={step}
              replay={replay}
              speed={speed}
              onRun={() => {
                setStep(5);
                setPlaying(true);
                root.current?.querySelector<HTMLElement>('#tour-content')?.focus();
              }}
            />
            <div className="diagram-legend">
              <span>
                <i className="legend-line dashed" /> Load code / metadata
              </span>
              <span>
                <i className="legend-line" /> Runtime message
              </span>
              <span>
                <i className="legend-node" /> Plugin
              </span>
              <span>
                <i className="legend-node module" /> Module
              </span>
            </div>
            <div className="narration" aria-live="polite" aria-atomic="true">
              <div className="step-count">
                {String(step + 1).padStart(2, '0')}
                <span> / {scenes.length}</span>
              </div>
              <div>
                <p className="eyebrow chapter-eyebrow">{chapters[scene.chapter].title}</p>
                <h2>{scene.title}</h2>
                <p>{scene.caption}</p>
                {scene.packet && (
                  <code className="packet-caption">
                    <span>↳</span> {scene.packet}
                  </code>
                )}
              </div>
            </div>
            <div className="transport">
              <div className="playback-group">
                <button className="play-button" onClick={togglePlayback}>
                  {playing ? <Pause size={15} /> : <Play size={15} />}
                  <span>{playing ? 'Pause tour' : 'Play tour'}</span>
                </button>
                <button
                  className="icon-button"
                  aria-label="Replay step"
                  onClick={() => setReplay(replay + 1)}
                >
                  <RotateCcw size={17} />
                </button>
                <label className="speed-control">
                  <span className="sr-only">Playback speed</span>
                  <select value={speed} onChange={(event) => setSpeed(Number(event.target.value))}>
                    <option value={0.5}>0.5×</option>
                    <option value={1}>1×</option>
                    <option value={1.5}>1.5×</option>
                    <option value={2}>2×</option>
                  </select>
                </label>
              </div>
              <div className="step-dots" aria-label="Choose a step">
                {scenes.map((item, index) => (
                  <button
                    key={item.title}
                    aria-label={`Step ${index + 1}: ${item.title}`}
                    aria-current={index === step ? 'step' : undefined}
                    className={index <= step ? 'visited' : ''}
                    onClick={() => go(index)}
                  />
                ))}
              </div>
              <div className="navigation-group">
                <button
                  className="back-button"
                  aria-label="Previous step"
                  disabled={step === 0}
                  onClick={() => go(step - 1)}
                >
                  <ArrowLeft size={16} />
                </button>
                <button
                  className="next-button"
                  onClick={() => go(step === scenes.length - 1 ? 0 : step + 1)}
                >
                  {step === scenes.length - 1 ? 'Start again' : 'Next'}
                  <ArrowRight size={16} />
                </button>
              </div>
            </div>
          </section>
        </div>
        <div className="below-tour">
          <p className="keyboard-hint">
            <kbd>←</kbd>
            <kbd>→</kbd> to explore <span>·</span> <kbd>space</kbd> to play or pause{' '}
            <span>when the tour is focused</span>
          </p>
          <details className="technical-notes">
            <summary>
              Go a little deeper <ChevronDown size={15} />
            </summary>
            <p>{scene.detail}</p>
          </details>
        </div>
        <footer className="page-footer">
          <p>
            Independent guide to an open-source ecosystem.
            <br />
            <span>Built for the next contributor.</span>
          </p>
          <details className="source-notes">
            <summary>
              Sources & architecture notes <ArrowUpRight size={13} />
            </summary>
            <ul>
              {references.map(([title, url]) => (
                <li key={url}>
                  <a href={url}>{title}</a>
                </li>
              ))}
            </ul>
            <p>
              Conceptual simulation, informed by the linked source snapshots. Live deployments may
              use different versions.
            </p>
          </details>
          <span className="footer-mark">
            {'{'} learn by looking {'}'}
          </span>
        </footer>
      </main>
    </div>
  );
}
