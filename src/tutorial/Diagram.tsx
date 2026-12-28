import { useId } from 'react';
import type { Scene } from './scenes';

type Props = { scene: Scene; step: number; replay: number; speed: number; onRun: () => void };
const routes: Record<string, string> = {
  language: 'M240 510 L240 425 L175 425 L175 180',
  bundle: 'M800 510 L800 425 L260 425 L260 180',
  boot: 'M800 510 L800 170',
  handshake: 'M330 340 L670 340',
  command: 'M210 260 L210 340 L790 340 L790 260',
  file: 'M790 260 L790 300 L210 300 L210 205',
  evaluate: 'M745 165 L835 165 L835 220 L745 220 Z',
  output: 'M790 260 L790 340 L210 340 L210 235',
  register: 'M790 260 L885 260 L885 295',
  plugin: 'M386 510 L386 390 L300 390 L300 295',
  visual: 'M885 295 L885 370 L300 370 L300 295',
  packaging: 'M800 510 L800 450 L885 450 L885 295',
  import: 'M770 174 L770 235 L870 235 L870 335',
  resolve: 'M870 363 L970 363 L970 410 L132 410 L132 390 M132 410 L604 410 L604 510',
  module: 'M800 510 L800 440 L905 440 L905 205 L850 205',
  moduleTab: 'M905 205 L950 205 L950 385 L300 385 L300 295',
};
function Node({
  x,
  y,
  w = 150,
  title,
  sub,
  kind = 'plugin',
  active,
}: {
  x: number;
  y: number;
  w?: number;
  title: string;
  sub: string;
  kind?: string;
  active: boolean;
}) {
  return (
    <g className={`diagram-node ${kind} ${active ? 'active' : ''}`}>
      <rect x={x} y={y} width={w} height={55} rx={9} />
      <text x={x + 12} y={y + 23} className="node-title">
        {title}
      </text>
      <text x={x + 12} y={y + 41} className="node-sub">
        {sub}
      </text>
      <circle cx={x + w} cy={y + 28} r={4} />
    </g>
  );
}
/** Conceptual architecture diagram. Scene state determines visible components and message paths. */
export function Diagram({ scene, step, replay, speed, onRun }: Props) {
  const id = useId();
  const active = (id: string) => scene.focus.includes(id) || scene.focus.includes('all');
  const path = scene.route ? routes[scene.route] : undefined;
  const ready = step >= 4;
  const exampleCode =
    scene.code ??
    (scene.chapter === 3 && step < 17
      ? 'from rune import heart, show\nshow(heart)'
      : scene.chapter === 2
        ? 'draw_data(pair(1, 2))'
        : 'print(1 + 2)');
  return (
    <div
      className="diagram-scroll"
      tabIndex={0}
      role="region"
      aria-label="Architecture diagram; scroll horizontally on small screens"
    >
      <svg
        viewBox="0 0 1000 590"
        className="architecture"
        role="img"
        aria-labelledby={`${id}-title ${id}-desc`}
      >
        <title id={`${id}-title`}>Conductor architecture: {scene.title}</title>
        <desc id={`${id}-desc`}>
          {scene.caption} Host and runner are separate environments. Named channels connect their
          Conduits. External catalogs locate bundles.
        </desc>
        <defs>
          <pattern id={`${id}-grid`} width="20" height="20" patternUnits="userSpaceOnUse">
            <circle cx="1" cy="1" r="0.7" fill="currentColor" opacity=".13" />
          </pattern>
          <marker
            id={`${id}-arrow`}
            viewBox="0 0 10 10"
            refX="8"
            refY="5"
            markerWidth="6"
            markerHeight="6"
            orient="auto-start-reverse"
          >
            <path d="M0 0L10 5L0 10" fill="currentColor" />
          </marker>
        </defs>
        <rect width="1000" height="590" fill={`url(#${id}-grid)`} />
        <rect className="framework" x="28" y="88" width="944" height="354" rx="18" />
        <text x="46" y="430" className="framework-label">
          CONDUCTOR · SHARED COMMUNICATION FRAMEWORK
        </text>
        <g className={`environment ${active('frontend') ? 'highlight' : ''}`}>
          <rect x="48" y="35" width="330" height="365" rx="14" />
          <path d="M48 83H378" />
          <circle cx="66" cy="59" r="3" />
          <circle cx="78" cy="59" r="3" />
          <circle cx="90" cy="59" r="3" />
          <text x="108" y="64" className="environment-title">
            Frontend
          </text>
          <text x="360" y="64" textAnchor="end" className="tag-label">
            HOST
          </text>
        </g>
        <text x="69" y="108" className="small-label">
          main.py · read only
        </text>
        <rect className="code-bg" x="66" y="119" width="294" height="80" rx="8" />
        {exampleCode.split('\n').map((line, i) => (
          <text key={i} x="81" y={150 + i * 23} className="code-text">
            {line}
          </text>
        ))}
        <foreignObject x="66" y="210" width="132" height="37">
          <button className="run-example" onClick={onRun} aria-label="Run example">
            ▸ Run
          </button>
        </foreignObject>
        <text x="218" y="232" className="output-text">
          {scene.output ? '› 3' : '› output'}
        </text>
        <g className={step >= 3 ? 'revealed' : 'unrevealed'}>
          <g className={`environment runner ${active('runner') ? 'highlight' : ''}`}>
            <rect x="622" y="35" width="330" height="365" rx="14" />
            <path d="M622 83H952" />
            <text x="643" y="64" className="environment-title">
              Runner
            </text>
            <text x="930" y="64" textAnchor="end" className="tag-label">
              WEB WORKER
            </text>
          </g>
          <Node
            x={646}
            y={119}
            w={282}
            title="Python evaluator"
            sub="Py2JS · processes the program"
            kind="evaluator"
            active={active('evaluator')}
          />
          <text x="648" y="194" className="small-label">
            {step >= 15
              ? 'DATA INTERFACE ↔ MODULE FUNCTIONS'
              : 'A separate environment for execution'}
          </text>
          {step >= 15 && (
            <>
              <path className="local-link" d="M720 174V220H845" />
              <Node
                x={812}
                y={202}
                w={116}
                title="Module"
                sub="exports + values"
                kind="module"
                active={active('module')}
              />
            </>
          )}
          <Node
            x={646}
            y={270}
            w={148}
            title="Runner bridge"
            sub="core runner plugin"
            active={active('runnerBridge')}
          />
          {step >= 9 && (
            <Node
              x={812}
              y={270}
              w={116}
              title="Feature plugin"
              sub="runner side"
              active={active('runnerPlugin')}
            />
          )}
        </g>
        {step >= 4 && (
          <>
            <Node
              x={66}
              y={270}
              w={132}
              title="Host bridge"
              sub="core host plugin"
              active={active('hostBridge')}
            />
            {step >= 10 && (
              <Node
                x={216}
                y={270}
                w={144}
                title={scene.visual ? 'Visualization' : 'Feature plugin'}
                sub={
                  scene.visual
                    ? scene.chapter === 3 && step < 17
                      ? '♡ · module display'
                      : '● ── ● ── ●'
                    : 'host side · tab'
                }
                active={active('hostPlugin')}
              />
            )}
            {step >= 13 && (
              <>
                <Node
                  x={66}
                  y={335}
                  w={132}
                  title="Module loader"
                  sub="host · resolve URL"
                  active={active('hostLoader')}
                />
                <Node
                  x={812}
                  y={335}
                  w={116}
                  title="Module loader"
                  sub="runner · load"
                  active={active('runnerLoader')}
                />
              </>
            )}
            <path className="channel" d="M210 340H790" />
            <path className="channel secondary" d="M300 370H885" />
            <circle className="endpoint" cx="210" cy="340" r="7" />
            <circle className="endpoint" cx="790" cy="340" r="7" />
            <text x="224" y="360" textAnchor="start" className="node-sub">
              Conduit
            </text>
            <text x="776" y="360" textAnchor="end" className="node-sub">
              Conduit
            </text>
            <rect className="channel-label-bg" x="411" y="318" width="178" height="43" rx="8" />
            <text x="500" y="336" textAnchor="middle" className="channel-label">
              NAMED CHANNELS
            </text>
            <text x="500" y="351" textAnchor="middle" className="node-sub">
              {ready ? 'bidirectional · connection ready' : 'connecting'}
            </text>
          </>
        )}
        <text x="48" y="478" className="small-label">
          EXTERNAL RESOURCES
        </text>
        <Node
          x={48}
          y={498}
          w={220}
          title="Language catalog"
          sub="language → evaluator URL"
          kind="resource"
          active={active('languages')}
        />
        <Node
          x={286}
          y={498}
          w={200}
          title="Plugin catalog"
          sub="plugin ID → web entry point"
          kind="resource"
          active={active('plugins')}
        />
        <Node
          x={504}
          y={498}
          w={200}
          title="Module catalog"
          sub="module name → bundle + tabs"
          kind="resource"
          active={active('modules')}
        />
        <Node
          x={722}
          y={498}
          w={230}
          title="Hosted bundles"
          sub="py-slang · plugins · modules"
          kind="resource"
          active={active('bundles')}
        />
        {path && (
          <g key={`${step}-${replay}`} className="message">
            <path
              className={`message-path ${['language', 'bundle', 'plugin', 'module', 'packaging'].includes(scene.route!) ? 'fetch-path' : ''}`}
              d={path}
              markerEnd={`url(#${id}-arrow)`}
            />
            <circle r="5" className="packet">
              <animateMotion dur={`${2.6 / speed}s`} repeatCount="indefinite" path={path} />
            </circle>
          </g>
        )}
      </svg>
    </div>
  );
}
