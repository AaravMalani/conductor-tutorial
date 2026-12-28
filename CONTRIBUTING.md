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

If your home directory is read-only, use `npm --cache /tmp/conductor-npm-cache ci`. To reuse an installed browser, run `PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH=/usr/bin/chromium npm test`. Browser binaries can likewise use `PLAYWRIGHT_BROWSERS_PATH=/tmp/conductor-browsers` for installation and testing.

## Embed

The consumer-facing entry point is `src/tutorial/ConductorTutorial.tsx`. Copy the `tutorial` directory into a React application, install `lucide-react`, and import the stylesheet once:

```tsx
import { ConductorTutorial } from './tutorial/ConductorTutorial';
import './tutorial/tutorial.css';

<ConductorTutorial initialStep={0} className="my-tour" />;
```

- Requires React 19 and a browser. Server rendering is not supported; use a client-only boundary in documentation frameworks.
- `initialStep` is a zero-based scene index, clamped to the available range; non-finite values use zero. It only sets the initial state.
- `className` adds a class to the root. CSS is scoped beneath `.conductor-tutorial`.
- No routing, backend, stored preferences, authentication, or remote evaluator execution is required.
- `scenes.ts` owns captions, source references, and scene metadata. `Diagram.tsx` renders the conceptual topology. `ConductorTutorial.tsx` owns navigation and playback.

## Source accuracy

The references in `scenes.ts` pin the reviewed Conductor, frontend, py-slang, and plugin source snapshots. The plugin wiki provides supplementary concepts and may describe older packaging details. Keep current implementation behavior distinct from framework-wide guarantees.

- `print(1 + 2)` illustrates output, not an expression result.
- The initial evaluation sends a filename, then requests the file from the host.
- Optional plugin readiness is separate from protocol readiness.
- Source Academy modules use host/runner loader plugins. Local files and PyPI packages are outside this tour.
- The diagram groups protocol traffic for teaching; it is not a literal layout of MessagePorts.

## Decisions

- **React + TypeScript + SVG:** a portable component with explicit scene data can move into a documentation application without taking the standalone Vite shell with it. SVG keeps components and channels aligned while remaining resolution independent.
- **Simulated execution:** the tutorial illustrates verified architectural behavior without depending on remote bundles, network availability, or evaluator compatibility.
- **Local component state:** playback is ephemeral; no persistence or global store is needed. Navigating pauses playback, and the final scene stops automatic advancement.
- **CSS-based presentation:** scoped styles and semantic controls support themes, reduced motion, and keyboard access without an animation framework.
- **Documentation audiences:** visitor features belong in README; engineering policy belongs in AGENTS; setup and integration contracts belong here, following the owner's requested separation.

## Deployment

The GitHub Actions workflow builds the static site and deploys `dist` to GitHub Pages on pushes to `main` or manual dispatch. Enable GitHub Actions as the Pages source in repository settings. The relative Vite base supports the repository subpath.
