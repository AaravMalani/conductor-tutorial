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

- Work on `feat/minimal-konva-tour`, leaving main and its deployment unchanged. Do not request a branch choice again.
- Follow the visual grammar of https://github.com/source-academy/plugins/tree/main/src/web/cse-machine and the owner-provided screenshot: thin outlined boxes, simple arrows, monospace labels, and restrained decoration. Implement the diagram with Konva/react-konva.
- Backgrounds must be pure white in light mode and pure black in dark mode. Use neutral text/outlines and one muted blue accent, not saturated pure blue.
- Remove branding, introductory copy, sidebar chapters, badges unrelated to diagram resources, dotted grids, and footers. Keep Back, slide number, and Next at the top, the canvas, and one short caption. Put source links and technical notes behind a small Info button.
- The first slide immediately shows the frontend requesting the language directory. Draw the directory as a badge with an internet/globe icon and the label “Language Directory”. Show metadata returning before selecting Python's evaluator URL.
- Slides advance manually; each animation plays once on entry. Provide replay rather than automatic playback, speed, or pause controls. Reduced motion shows the completed state.
- Support pan/zoom with Reset view. Keep keyboard panning separate from slide navigation and make touch interactions usable.
- Improve cohesion: separate scene/content definitions, diagram geometry, canvas primitives, viewport handling, animation lifecycle, slide navigation, and information panels. Prefer explicit scene IDs/capabilities over numeric-index behavior.
- Run must animate the currently displayed example without substituting another program. Preserve the agreed conceptual architecture and source references.
- Acceptance includes build/format checks and browser tests for first-slide requests, one-shot/replay behavior, current-example Run behavior, themes, keyboard/touch navigation, pan/zoom reset, and mobile layout.
