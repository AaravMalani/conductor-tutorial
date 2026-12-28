# Maintain or embed the tutorial

## Run locally

Use Node.js 24 and npm.

```sh
npm ci
npm run dev
```

## Validate

```sh
npm run build
npm run format:check
npx playwright install chromium
npm test
```

If your home directory is read-only, use `npm --cache /tmp/conductor-npm-cache ci`. To reuse an installed browser, run `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm test`. Browser binaries can use `PLAYWRIGHT_BROWSERS_PATH=/tmp/conductor-browsers` for installation and testing.

Browser checks cover the first directory request and response, finite animation/replay, navigation, current-example execution, pure theme backgrounds, reduced motion, keyboard panning, zoom/reset, and mobile pinch gestures.

## Embed

Copy the `tutorial` directory into a browser-only React application. Install compatible versions of `react`, `react-dom`, `konva`, `react-konva`, and `lucide-react` from this repository’s package manifest, then import the stylesheet once:

```tsx
import { ConductorTutorial } from './tutorial/ConductorTutorial';
import './tutorial/tutorial.css';

<ConductorTutorial initialStep={0} className="my-tour" />;
```

- Requires React 19 and a browser with Canvas, ResizeObserver, and matchMedia. Server rendering is not supported; use a client-only boundary in documentation frameworks.
- `initialStep` sets the initial zero-based slide index, clamped to the available range. Non-finite values use zero. Later prop changes do not reset navigation.
- `className` adds a root class. All tutorial CSS is scoped beneath `.conductor-tutorial`; the standalone `shell.css` body reset is not needed by consumers.
- Each instance owns its slide, theme, animation, and viewport state. No router, global store, persistent preferences, backend, or remote execution is required.
- DOM controls and a semantic text equivalent accompany the Konva canvas for keyboard and screen-reader access.

## Responsibilities

| Unit                                                    | Owns                                                                                  |
| ------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `ConductorTutorial`                                     | Slide selection, theme, and information-panel visibility.                             |
| `SlideNavigation`, `InfoPanel`                          | Navigation controls and contextual help.                                              |
| `SlideWorkspace`                                        | The selected example and one-shot animation lifecycle.                                |
| `Diagram`, `ViewportControls`                           | Canvas integration and semantic interaction controls.                                 |
| `canvas/Architecture`, `canvas/primitives`              | Structural drawing and simple visual primitives.                                      |
| `canvas/FlowLayer`                                      | Message paths and packet interpolation.                                               |
| `hooks/useCanvasViewport`                               | Fit, resize, pan, zoom, and pinch handling.                                           |
| `hooks/useSlideAnimation`                               | A finite requestAnimationFrame timeline with cleanup.                                 |
| `hooks/useReducedMotion`                                | Motion preference and system preference updates.                                      |
| `model`, `geometry`, `examples`, `scenes`, `references` | Typed contracts, spatial layout, fixed programs, slide content, and source citations. |

Scene IDs are stable. Reordering a slide must not change which nodes, paths, or example it presents. Geometry uses a shared logical coordinate system; the viewport transforms the canvas and HTML Run control together.

## Source accuracy

`references.ts` pins the reviewed Conductor, frontend, py-slang, and module-loader snapshots. The plugin wiki provides supplementary concepts and may describe older packaging details.

- `print(1 + 2)` illustrates output, not an expression result.
- Initial evaluation sends a filename, then requests the file from the host.
- Optional-plugin readiness is distinct from protocol readiness.
- Source Academy modules use host/runner loader plugins. Local files and PyPI packages are outside the tour.
- Diagram paths group protocol traffic for teaching, rather than reproducing the literal arrangement of MessagePorts.

## Decisions

- **Minimal Konva canvas:** the owner selected [the CSE machine](https://github.com/source-academy/plugins/tree/main/src/web/cse-machine) as the visual reference. Its [environment-diagram configuration](https://github.com/source-academy/plugins/blob/7b21b319598450f8cc46d28247a8e24808b60dd1/src/web/environment-diagram/src/CseMachineConfig.ts) informs thin outlines, small corner radii, monospace labels, and simple arrows. Pure white/black backgrounds and a muted blue accent replace the former decorative shell.
- **Manual slides:** each slide animates once. Replay starts its timeline again. Automatic tour advancement, pause, and speed controls were removed by the accepted redesign, replacing the previous playback contract.
- **Current-example execution:** Run animates the displayed fixed example within the current slide, so a module example never becomes an arithmetic program.
- **Canvas imports:** register only the required Konva shapes and keep the renderer in its own Vite chunk, avoiding unused filters and keeping the application shell separately cacheable.
- **Separate state owners:** slide selection, example execution, timing, viewport behavior, and drawing each have a focused owner. Konva replaces the previous SVG implementation; no parallel renderer is retained.
- **Simulated execution:** no external evaluator or plugin code is downloaded or executed. This keeps teaching independent of network access and evaluator compatibility.
- **Accessible interaction:** HTML navigation, a transformed HTML Run button, keyboard canvas controls, text equivalents, and reduced motion accompany canvas drawing. The canvas owns arrow-key panning; it does not trigger slide shortcuts.
- **Documentation audiences:** visitor instructions belong in README, engineering policy in AGENTS, and maintainer/integrator contracts here.

## Deployment

The GitHub Actions workflow validates pull requests and deploys the static site on pushes to `main` or manual dispatch. This redesign stays on `feat/minimal-konva-tour`; pushing that branch does not replace the deployed main version. Relative asset paths support the GitHub Pages repository subpath.
