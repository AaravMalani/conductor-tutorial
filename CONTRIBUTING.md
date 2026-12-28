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
npm test
```

If your home directory is read-only, use `npm --cache /tmp/conductor-npm-cache ci`. To reuse an installed browser, run `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm test`. The visual suite uses the npm-pinned browser described below.

Browser checks cover the first directory request and response, finite animation/replay, navigation, current-example execution, pure theme backgrounds, reduced motion, keyboard panning, zoom/reset, and mobile pinch gestures.

## Embed

Copy the `tutorial` directory into a browser-only React application. Install compatible versions of `react`, `react-dom`, `konva`, `react-konva`, and `lucide-react` from this repository’s package manifest, plus `@fontsource/ibm-plex-mono`, then import the stylesheet once:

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

| Unit                                                              | Owns                                                                                                          |
| ----------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `ConductorTutorial`                                               | Slide selection, theme, and information-panel visibility.                                                     |
| `SlideNavigation`, `InfoPanel`                                    | Navigation controls and contextual help.                                                                      |
| `SlideWorkspace`                                                  | The selected example and one-shot animation lifecycle.                                                        |
| `Diagram`, `ViewportControls`                                     | Canvas integration and semantic interaction controls.                                                         |
| `canvas/Architecture`, `canvas/primitives`                        | Structural drawing and simple visual primitives.                                                              |
| `canvas/FlowLayer`                                                | Draws supplied connections, crossing gaps, and backed payload labels.                                         |
| `hooks/useCanvasViewport`                                         | Fit, resize, pan, zoom, and pinch handling.                                                                   |
| `hooks/useSlideAnimation`                                         | A finite requestAnimationFrame timeline with cleanup.                                                         |
| `hooks/useReducedMotion`                                          | Motion preference and system preference updates.                                                              |
| `model`, `layout`, `geometry`, `examples`, `scenes`, `references` | Typed contracts, component bounds, connection endpoints, fixed programs, slide content, and source citations. |
| `routing`, `flowPresentation`, `layoutValidation`                 | Obstacle-aware paths, deterministic animation frames, and geometric invariants.                               |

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

The GitHub Actions workflow validates pull requests and deploys the static site on pushes to `main` or manual dispatch. Follow-up GUI corrections use a new branch from merged main; pushing a feature branch does not replace the deployed main version. Relative asset paths support the GitHub Pages repository subpath.

## GUI correctness and visual review

- `layout.ts` owns component bounds, parents, label areas, and frontend content/control areas. Internal labels stay inside boxes; frontend and runner use matching rows.
- `geometry.ts` describes physical connections using typed node/port endpoints. Request and response phases reference the same connection. `routing.ts` derives orthogonal paths around occupied bounds instead of maintaining response coordinate arrays.
- `flowPresentation.ts` calculates deterministic growth and payload-label movement. One rendered path represents a bidirectional connection. The former decorative conduit line and unlabeled pair-circle placeholder are removed.
- `layoutValidation.ts` and the layout/routing tests verify containment, text fit, sibling separation, docking, obstacle avoidance, and deduplication. Negative cases demonstrate that violations are rejected.
- The bundled IBM Plex Mono font loads before the first slide mounts. Tests measure rendered text against the layout contract. `useCanvasViewport` measures before painting so Reset returns to the measured initial view.

### Run the checks

```sh
npm run build
npm run format:check
npm test
npm run visual:report
```

The npm lockfile pins the test browser (`@sparticuz/chromium` 158.0.1, engine 158.0.8127.0) and Playwright. The test runtime uses CPU rendering, grayscale text antialiasing, and the same bundled font locally and on the Ubuntu 24.04 CI runner; a separate Playwright browser download is not required. The browser is used only for disposable test contexts. An executable override is suitable for behavioral diagnosis, but visual tests reject an engine-version mismatch.

### Review a visual change

1. Run the geometric and behavioral tests and resolve failures before generating candidate baselines.
2. Generate candidates with `npm run test:visual -- --update-snapshots`.
3. Run `npm run visual:report`. Inspect every desktop slide in both theme contact sheets, the mobile sheet, and the controlled animation frames in `test-results/visual-review/`. Open full-size captures from `test-results/visual-current/` wherever detail is unclear.
4. Reject captures with missing controls, partial rasterization, clipping, obscured labels, or misleading connections. Baseline generation is not visual approval.
5. Rerun `npm test` without updating snapshots. Commit only the reviewed images in `tests/visual-baselines/` with their relevant code/test changes.

The matrix covers all 18 slides in both themes, representative mobile views, and intermediate request-growth, response-label, and Worker entrance frames. Tests freeze viewport size, pixel ratio, locale, timezone, motion, and animation time. Missing or changed baselines fail normal runs. A small antialiasing tolerance is configured; geometric checks independently reject overlaps and invalid routing.

CI always generates contact sheets and uploads the `gui-validation` artifact, containing the HTML report, current captures, and failure screenshots/traces. Screenshot failures include actual/expected/diff evidence. Generated review material belongs in ignored `test-results/` and `playwright-report/`, not application source.

The CI failure reporter also supports opt-in `GUI_DIAGNOSTICS=1` to expose one failing render as capped preview chunks when artifact downloads are unavailable. A round-trip test verifies that annotation transport preserves the image bytes. Keep this option off during normal runs.

### Runtime sequence and concrete displays

- The static introduction mounts no canvas or animation. Next enters the directory request; payload travel follows path distance at 240 logical units/second, with 200 ms dwell at each end and a 1.2-second minimum phase.
- The frontend creates `new Worker(evaluatorURL, { type: 'module' })`. Inside that Worker, `initialise(Evaluator)` constructs a runner Conduit, then registers `RunnerPlugin`, whose constructor creates the evaluator. The entrance animation presents these ownership boundaries in that order.
- Conduit construction calls `ConnectionProtocol.start`, which sends HELLO immediately. Evaluator construction therefore follows the start of HELLO negotiation; it does not precede HELLO. The frontend awaits `conduit.ready` before application traffic. The compatibility slide isolates that negotiation for explanation rather than implying a separate READY wire message.
- Py2JS forwards printed output through `sendOutput`: evaluator → runner bridge → host bridge → output area.
- The Data visualizer adapter and module-loader runner plugin come with the evaluator bundle. The host bridge and host module loader come with the frontend. The visualizer web bundle, rune module bundle, and Rune tab bundle are external loads.
- `draw_data(pair(1, 2))` displays two adjacent fields containing 1 and 2. This is a fixed pair illustration, not a general-purpose evaluator or visualizer.
- The rune module calls its loader-provided `loadTab('Rune')`. The frontend resolves and imports `tabs/Rune.js`, then registers the concrete Rune tab through its host plugin. The rune channel carries display data after the tab is available. The diagram groups this lazy display setup on one slide.

These details are supported by the pinned links in Information, including Conductor initialization/HELLO, the frontend's plugin-loading callback, and the rune module implementation. Bundle download arrows show their current direction; actual bidirectional channels retain one shared path.

### Persistent components and loading resources

- Established core, Data visualizer, module-loader, and Rune channels remain bidirectional. Idle channels and plugin frames use neutral gray; each message highlights its current channel/endpoints. Only the current transient fetch, call, or registration is drawn, so completed operations do not accumulate overlapping routes.
- Scene data explicitly lists already-live channels. A persistent channel introduced by a flow remains for later phases. Each scene declares its loaded components, so direct navigation and Replay remain deterministic. The Data visualizer pair and Rune heart occupy separate, centered display areas; both plugin boxes persist once loaded.
- Module resolution and module download are separate operations: the directory supplies metadata; the runner imports the resolved bundles/rune.js resource, then registers the module locally. A separate resource badge prevents implying that the directory embeds executable code.
- Py2JsEvaluator, not its Data visualizer adapter, currently calls hostLoadPlugin immediately after registering the adapter. The tour shows the local call into the runner bridge, followed by its host request. Plugin packaging details now live in the registration/loading notes rather than a standalone slide.
- Distance timing uses the same routed paths as rendering. Worker entrance follows phase progress rather than assuming all phases last equally long. Geometry checks sample phases with live channels and reject collinear overlap between distinct connections. Small gaps distinguish crossings; moving payload labels use an opaque backing over links, while settled labels avoid other links. Both avoid visible component bounds.

### Arrival and call presentation

- Flows declare arrival nodes once. `nodeVisibility.ts` derives which are visible from the shared distance-based timeline; the renderer and its accessible component list use that result. Routing still uses final bounds, so revealing a resource or component does not reroute the arrow.
- Remote Rune resource badges appear on request arrival. The loaded module and Rune tab appear on registration arrival. Replay resets this sequence; reduced motion shows its completed state.
- `payloadPresentation.ts` owns moving and settled label placement. Moving labels are painted last with an opaque backing, so crossing a link does not hide the text. Settled labels find a clear location away from other links.
- The evaluator-to-adapter draw_data(...) call precedes the pair-data channel message in both the slide and Run sequence. The evaluator-to-module show(heart) path has a readable horizontal segment. A flow may override its physical connection’s drawing kind to distinguish a local call from registration on the same relationship.
