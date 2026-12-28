import type { Slide } from './model';
import { flows } from './geometry';
import { coreNodes, pluginNodes, moduleNodes, moduleLoaderNodes } from './examples';
export const scenes: Slide[] = [
  {
    id: 'intro',
    title: 'Follow a program through Conductor',
    caption: 'Choose Next to begin. Nothing moves until you do.',
    detail:
      'A conceptual walkthrough for new contributors. The fixed examples simulate the architecture locally; they do not execute Python or download plugins.',
    nodes: [],
    focus: [],
    flows: [],
    example: 'arithmetic',
  },
  {
    id: 'language-request',
    title: 'Request the language directory',
    caption:
      'The frontend requests the language directory over the internet. The directory returns metadata, including the Python evaluator’s URL.',
    detail:
      'The directory is a catalog, not the evaluator itself. A language can offer multiple evaluators with different execution strategies. Here we choose Python §2 with Py2JS.',
    nodes: ['frontend', 'languages'],
    focus: ['languages'],
    flows: [flows.languageRequest, flows.languageResponse],
    example: 'arithmetic',
  },
  {
    id: 'evaluator-url',
    title: 'Select an evaluator',
    caption:
      'Python’s directory entry points to an evaluator hosted by py-slang, independently of the frontend.',
    detail:
      'Example URL: https://source-academy.github.io/py-slang/Py2JsEvaluator2.js. This tutorial illustrates that relationship without downloading or executing the bundle.',
    nodes: ['frontend', 'languages', 'bundle'],
    focus: ['bundle'],
    flows: [flows.evaluatorRequest, flows.evaluatorResponse],
    example: 'arithmetic',
  },
  {
    id: 'runner',
    title: 'Start a runner',
    caption:
      'The frontend creates a browser Worker. Startup code constructs its Conduit and registers the runner bridge, which creates the Python evaluator.',
    detail:
      'The runner is an execution environment; the evaluator processes the program. Conductor’s initialise(Evaluator) helper connects the runner side.',
    nodes: [...coreNodes, 'bundle'],
    focus: ['runner', 'evaluator'],
    flows: [flows.boot],
    example: 'arithmetic',
  },
  {
    id: 'connection',
    title: 'Connect the two environments',
    caption:
      'A Conduit on each side checks protocol compatibility. Plugins communicate through named, bidirectional channels.',
    detail:
      'The frontend awaits conduit.ready. Connection readiness does not imply that optional plugins or evaluations have finished. Conduits manage the link; Conductor is the framework.',
    nodes: coreNodes,
    focus: ['hostBridge', 'runnerBridge'],
    flows: [flows.hello, flows.ready],
    example: 'arithmetic',
  },
  {
    id: 'entry',
    title: 'Start with a filename',
    caption:
      'Run starts evaluation with an entry-point filename. The initial message names /main.py, rather than carrying all its source code.',
    detail:
      'The frontend calls hostPlugin.startEvaluator(entrypointFilePath). RunnerPlugin forwards ENTRY to the evaluator.',
    nodes: coreNodes,
    focus: ['hostBridge', 'runnerBridge'],
    flows: [flows.entry],
    example: 'arithmetic',
  },
  {
    id: 'file',
    title: 'Ask the host for the code',
    caption:
      'The evaluator asks for /main.py. The frontend owns the files and replies with the fixed Python program.',
    detail:
      'BasicEvaluator.startEvaluator calls requestFile(entryPoint). Later REPL entries can arrive as chunks; this slide follows the initial file.',
    nodes: coreNodes,
    focus: ['frontend', 'evaluator'],
    flows: [flows.fileRequest, flows.fileResponse],
    example: 'arithmetic',
  },
  {
    id: 'evaluate',
    title: 'Execute the Python program',
    caption: 'Py2JS parses Python, compiles it to JavaScript, and executes it inside the runner.',
    detail:
      'Conductor does not prescribe interpreter internals. Other py-slang evaluators use a CSE machine, bytecode, WebAssembly, or CPython through Pyodide.',
    nodes: coreNodes,
    focus: ['evaluator'],
    flows: [flows.evaluate],
    example: 'arithmetic',
  },
  {
    id: 'output',
    title: 'Return output',
    caption:
      'print(1 + 2) sends the text “3” to the frontend. Output, errors, and evaluation results are different message kinds.',
    detail:
      'Py2JS forwards print through sendOutput. A bare expression is not a visible final result in this evaluator. Current Conductor uses tagged __stdio messages.',
    nodes: coreNodes,
    focus: ['frontend', 'runnerBridge'],
    flows: [flows.output],
    example: 'arithmetic',
    showResult: true,
  },
  {
    id: 'register-plugin',
    title: 'Add a runner plugin',
    caption:
      'An evaluator can register an extension and request its host counterpart. Plugins also implement the core bridges and module loaders.',
    detail:
      'Python §2’s Py2JS evaluator registers a data-visualizer runner plugin. Not all plugins have a UI or require a pair.',
    nodes: [...coreNodes, 'runnerPlugin'],
    focus: ['runnerPlugin'],
    flows: [flows.registerRunner, flows.requestPlugin],
    example: 'data',
  },
  {
    id: 'load-plugin',
    title: 'Resolve and load a web plugin',
    caption:
      'The host resolves the requested plugin ID, loads its web entry point, and registers it with the Conduit and tab service.',
    detail:
      'The frontend checks built-in plugins first. External web plugins resolve through the configurable plugin catalog or a module-provided tab URL.',
    nodes: [...pluginNodes, 'plugins'],
    focus: ['plugins', 'hostPlugin'],
    flows: [flows.pluginRequest, flows.pluginResponse],
    example: 'data',
  },
  {
    id: 'plugin-channel',
    title: 'Connect the visualization',
    caption:
      'The runner and web plugins attach to an agreed channel. Structured data becomes a small visualization in the frontend.',
    detail:
      'The fixed example draw_data(pair(1, 2)) illustrates a reusable host visualization receiving evaluator-specific computation through a shared message format.',
    nodes: pluginNodes,
    focus: ['hostPlugin', 'runnerPlugin'],
    flows: [flows.visual],
    example: 'data',
    showResult: true,
  },
  {
    id: 'plugin-packaging',
    title: 'Register installed plugins too',
    caption:
      'Some plugins arrive as external bundles. Others are installed dependencies already included in the host or runner. Both need registration.',
    detail:
      'Packaging is separate from execution location. The plugins wiki distinguishes external and installable plugins; the current implementations may supply extra host services at registration.',
    nodes: pluginNodes,
    focus: ['runnerPlugin'],
    flows: [flows.package],
    example: 'data',
  },
  {
    id: 'module-import',
    title: 'Request a module',
    caption:
      'A Python import asks the runner’s module loader for extra program functions. A module is a specialized plugin with exports.',
    detail:
      'This tour covers Source Academy modules. Local Python files and PyPI packages use different mechanisms. The two module loaders are themselves plugins.',
    nodes: [...moduleLoaderNodes, 'modules'],
    focus: ['runnerLoader'],
    flows: [flows.import],
    example: 'rune',
  },
  {
    id: 'module-resolve',
    title: 'Resolve the module location',
    caption:
      'The runner loader asks the host loader to resolve a module name. The host consults its catalog and returns a bundle URL and declared tabs.',
    detail:
      'The host reads modules.json and derives bundles/<moduleName>.js. The loader response crosses a named channel; the runner then imports the bundle.',
    nodes: [...moduleLoaderNodes, 'modules'],
    focus: ['hostLoader', 'runnerLoader', 'modules'],
    flows: [flows.moduleRequest, flows.catalog, flows.moduleResponse],
    example: 'rune',
  },
  {
    id: 'module-load',
    title: 'Initialize the module exports',
    caption:
      'The runner imports the module bundle, registers it with the evaluator’s data interface, and initializes its exported functions.',
    detail:
      'The common data interface lets a module work without assuming the evaluator’s memory model. Some values pass directly; others use identifiers.',
    nodes: [...moduleNodes, 'modules'],
    focus: ['module', 'evaluator'],
    flows: [flows.moduleBundle],
    example: 'rune',
  },
  {
    id: 'module-call',
    title: 'Call through the data interface',
    caption:
      'The evaluator calls a module function through its data interface. Arguments and returned values cross this local boundary, not a host channel.',
    detail:
      'Modules expose functions to user programs. Their value interface is distinct from the messages that a visualization plugin sends between host and runner.',
    nodes: moduleNodes,
    focus: ['module', 'evaluator'],
    flows: [flows.moduleCall, flows.moduleReturn],
    example: 'rune',
  },
  {
    id: 'module-display',
    title: 'Open a module display',
    caption:
      'When a module needs a frontend display, it requests a declared host tab. show(heart) can then produce a visual response.',
    detail:
      'The runner loader supplies a loadTab callback. The host resolves the tab bundle separately from the module function bundle. Not every module needs a display.',
    nodes: moduleNodes,
    focus: ['module', 'hostPlugin'],
    flows: [flows.moduleCall, flows.loadTab],
    example: 'rune',
    showResult: true,
  },
  {
    id: 'overview',
    title: 'Independent pieces, one interface',
    caption:
      'The frontend hosts the experience. Evaluators execute programs, modules expose functions, and plugins connect capabilities through Conductor.',
    detail:
      'This is a conceptual simulation informed by the linked source snapshots. It does not run Python or fetch external plugins. Replay a slide or run the fixed example to follow a path again.',
    nodes: [...moduleNodes, 'languages', 'plugins', 'modules', 'bundle'],
    focus: [],
    flows: [],
    example: 'rune',
    showResult: true,
  },
];
