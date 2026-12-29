# Project engineering agreement

Accepted by the repository owner for this tutorial. Apply the [SWE playbook](https://github.com/AaravMalani/agentic-swe-playbook/blob/main/swe/SKILL.md).

## Coding standard

- Use strict TypeScript, focused React components, data-driven scenes, scoped CSS, and minimal dependencies.
- Keep playback state explicit and scene navigation deterministic. Separate tutorial content, rendering, and the standalone entry point.
- Keep the exported tutorial embeddable in Source Academy documentation, independent of routing and deployment.
- Use descriptive names, cohesive functions, shallow control flow, and minimal necessary comments. Document consumer-facing component contracts.
- Verify the production build and interaction behavior, including keyboard operation, reduced motion, mobile layouts, and themes.

## Decision process

- The agent may decide routine implementation details within the accepted scope.
- Record significant architecture choices and reasons in CONTRIBUTING.md's Decisions section. This destination replaces the original README decision section so README remains visitor-facing, as requested by the owner.
- Ask the owner before changing product scope or public APIs. Record accepted amendments in this file or the relevant decision entry; do not treat proposals as accepted.

## Product contract

- Audience: new Source Academy contributors, including developers unfamiliar with interpreters.
- Provide a source-informed conceptual walkthrough of frontend startup, evaluator discovery, Worker creation, Conduit handshake, file requests, output, plugins, and modules.
- Keep the example frontend sparse: fixed uneditable Python code, Run, and minimal output/visualization. Use print for Python output.
- Use manual slide navigation with a single animation that plays once when a slide opens, plus Replay. The accepted redesign removes automatic tour playback and speed controls. Keep keyboard controls and reduced motion.
- Simulate the architecture locally rather than executing remotely fetched evaluator bundles.
- Preserve distinct loading, registration, channel messaging, and module-call paths. Include links to the sources informing the explanation.
- Delivery target: public AaravMalani/conductor-tutorial repository and GitHub Pages. Before the first commit, show its exact file scope and obtain the explicit approval required by the invoked SWE skill.

## Version control

- Use Conventional Commits: `<type>(<optional scope>): <description>`, such as `feat(tour): animate module loading`.
- Keep commits small and atomic: each should express one coherent change, with its relevant tests and documentation. Avoid bundling unrelated changes.
- The owner authorized publishing the initial reviewed implementation as one conventional commit and deferred splitting it until later. This is a scoped bootstrap exception; do not rewrite published history without explicit authorization.

## Documentation

- README.md is for tutorial visitors: explain benefits, features, and controls in concise bullets and steps.
- CONTRIBUTING.md serves maintainers and integrators: setup, checks, embedding, source references, and architectural decisions.
- Keep engineering policy here rather than in visitor-facing documentation.

## Accepted minimal Konva redesign

- The initial Konva redesign was merged by the owner. Perform follow-up GUI fixes on a new branch from merged main; do not change main or ask for another branch choice.
- Follow the visual grammar of https://github.com/source-academy/plugins/tree/main/src/web/cse-machine and the owner-provided screenshot: thin outlined boxes, simple arrows, monospace labels, and restrained decoration. Implement the diagram with Konva/react-konva.
- Backgrounds must be pure white in light mode and pure black in dark mode. Use neutral text/outlines and one muted blue accent, not saturated pure blue.
- Remove branding, sidebar chapters, badges unrelated to diagram resources, dotted grids, and footers. Keep Back, slide number, and Next at the top, the canvas, and one short caption. Put source links and technical notes behind a small Info button.
- The first slide contains only static introductory text and no animation or canvas. Animations begin on slide two after Next. The first animated slide shows the frontend requesting the language directory. Draw the directory as a badge with an internet/globe icon and the label “Language Directory”. Show metadata returning before selecting Python's evaluator URL.
- Slides advance manually; each animation plays once on entry. Provide replay rather than automatic playback, speed, or pause controls. Reduced motion shows the completed state.
- Support pan/zoom with Reset view. Keep keyboard panning separate from slide navigation and make touch interactions usable.
- Improve cohesion: separate scene/content definitions, diagram geometry, canvas primitives, viewport handling, animation lifecycle, slide navigation, and information panels. Prefer explicit scene IDs/capabilities over numeric-index behavior.
- Run must animate the currently displayed example without substituting another program. Preserve the agreed conceptual architecture and source references.
- Acceptance includes build/format checks and browser tests for first-slide requests, one-shot/replay behavior, current-example Run behavior, themes, keyboard/touch navigation, pan/zoom reset, and mobile layout.

## GUI layout and validation requirements

- Describe physical connections by typed node/port endpoints. Request and response phases reuse one connection; render bidirectional traffic as one shared path. Do not hand-code separate response coordinates.
- Every component defines bounds, parent ownership, internal label/content areas, and docking ports. Labels must fit their boxes. Child components and controls must remain inside their parent; siblings must not overlap.
- Route orthogonal connections around unrelated components, text, and controls. Derive geometry from the same layout used for drawing. Remove decorative lines that could be mistaken for protocol connections.
- Animate connection growth toward its destination, then move a readable payload label back along the same path. Do not substitute an unlabeled dot for data. Animations remain finite; reduced motion shows a readable completed state.
- Validate layout and routing geometrically: containment, label fit, sibling overlap, valid docking, obstacle avoidance, and connection deduplication. Exercise every slide and all Run examples. Include negative checks so intentionally broken geometry is rejected.
- Maintain deterministic screenshot baselines for every slide in both themes and representative mobile views. Include controlled intermediate animation frames as well as completed states. Use fixed fonts, viewport, pixel ratio, reduced-motion settings, and a pinned browser environment.
- Generate a contact sheet of the rendered slide matrix for human review. Inspect it and relevant full-size screenshots before accepting new or changed baselines. Never update snapshots blindly to make CI pass.
- CI must run geometric, behavioral, and visual checks and upload the screenshot report/contact sheet, with actual/expected/diff evidence on failures. A passing DOM/control test does not establish visual correctness.
- Keep the minimal appearance and existing accessibility, pan/zoom, touch, replay, and current-example behavior. Use labeled, meaningful example values rather than unexplained placeholder drawings.

## Accepted runtime refinements

- Start on a static introduction. Animate only after the visitor advances to slide two; keep Replay disabled on the introduction.
- Time payload travel by logical path distance (240 canvas units per second, with 200 ms at each end and a 1.2-second minimum per phase), independent of zoom. This replaces the former fixed seven-second phases. Cover startup entrance and return traffic with controlled intermediate screenshots.
- Show Worker creation before its local runner bridge and evaluator. Conduit construction starts HELLO immediately; evaluator construction follows while compatibility negotiation is in progress. Application traffic waits for readiness. Do not imply remote object construction by the frontend or a separate READY wire message.
- Output originates in the evaluator, passes through both bridges, and reaches the frontend output area.
- The frontend host callback resolves, imports, and registers external web plugins. The visualizer does not load itself.
- Use the concrete Data visualizer for the fixed pair(1, 2) example and draw its two fields. Use the concrete Rune tab for rune; show the frontend loading its separate tab bundle.
- Label bundled frontend/evaluator components and external resources explicitly. Preserve one shared route for request/response traffic; a bundle download is directional.

- Keep established channels visible with arrowheads at both ends. Highlight the channel carrying the current message; gray it when idle, including after playback completes. Retain loaded plugins through subsequent slides and gray inactive plugin labels/outlines. Keep Data visualizer and Rune tab as distinct components.
- Keep completed transient fetch/call/registration arrows out of subsequent operations. Separate docking positions for catalog fetches and live channels. Validate that distinct connections never share collinear segments; perpendicular crossings are allowed and need a small visual gap to avoid implying a junction. Moving payload labels remain visible above links with an opaque backing; parked labels avoid unrelated links.
- The checked Py2JsEvaluator constructor registers the Data visualizer runner adapter, then calls conductor.hostLoadPlugin itself. Show that evaluator-to-runner-bridge call and the channel request to the host; do not attribute it to the adapter.
- Fold plugin packaging information into registration/loading slides; remove the separate packaging slide.
- Module metadata returns a URL. Draw bundles/rune.js as a separate external bundle resource and fetch it from the runner loader before local module registration.
- Center the pair and Rune heart vertically within their plugin boxes. Draw the heart as a filled vector in pure black on white and pure white on black, avoiding font-baseline alignment.

- Reveal the remote Rune bundle/tab resource when its request arrow arrives, and reveal the loaded rune module/Rune tab when its registration arrow arrives. Keep routes based on final geometry so revealing a node does not move the path. Replay resets arrivals; reduced motion reveals the final state.
- Show draw_data(...) from the Python evaluator to its Data visualizer runner adapter before the data-channel message. Show show(heart) from the evaluator to the rune module through the local data interface, with enough space to read the call label.
