import type { Slide } from './model';
import { connections, flows } from './geometry';
import {
  coreNodes,
  pluginNodes,
  moduleNodes,
  moduleLoaderNodes,
  dataVisualizationFlows,
} from './examples';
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
      'The runner is an execution environment; the evaluator processes the program. Inside the Worker, initialise(Evaluator) constructs its Conduit (sending HELLO immediately), then registers RunnerPlugin, whose constructor creates the evaluator. This is local construction, not a frontend object crossing the Worker boundary.',
    nodes: [...coreNodes, 'bundle'],
    focus: ['runner', 'evaluator'],
    flows: [flows.boot, flows.initialise],
    example: 'arithmetic',
  },
  {
    id: 'connection',
    title: 'Connect the two environments',
    caption:
      'HELLO starts during each Conduit’s construction, before the runner constructs its evaluator. The peers check compatibility while startup proceeds. Plugins communicate through named, bidirectional channels.',
    detail:
      'The frontend awaits conduit.ready. Connection readiness does not imply that optional plugins or evaluations have finished. Conduits manage the link; Conductor is the framework.',
    nodes: coreNodes,
    focus: ['hostBridge', 'runnerBridge'],
    channels: [connections.core],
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
    channels: [connections.core],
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
    channels: [connections.core],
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
    channels: [connections.core],
    flows: [flows.evaluate],
    example: 'arithmetic',
  },
  {
    id: 'output',
    title: 'Return output',
    caption:
      'print(1 + 2) originates in the evaluator, passes through the runner bridge and host bridge, then appears in the frontend. Output, errors, and evaluation results are different message kinds.',
    detail:
      'Py2JS forwards print through sendOutput. A bare expression is not a visible final result in this evaluator. Current Conductor uses tagged __stdio messages.',
    nodes: coreNodes,
    focus: ['frontend', 'runnerBridge'],
    channels: [connections.core],
    flows: [flows.evaluatorOutput, flows.output, flows.renderOutput],
    example: 'arithmetic',
    showResult: true,
  },
  {
    id: 'register-plugin',
    title: 'Add a runner plugin',
    caption:
      'An evaluator can register an extension and request its host counterpart. Plugins also implement the core bridges and module loaders.',
    detail:
      'The Data visualizer runner adapter is bundled in evaluator.js. Py2JsEvaluator registers it, then calls conductor.hostLoadPlugin itself; the adapter does not make this call. Bundled plugins still need registration. Not every plugin has a UI.',
    nodes: [...coreNodes, 'runnerPlugin'],
    focus: ['runnerPlugin'],
    channels: [connections.core],
    flows: [flows.registerRunner, flows.hostLoadCall, flows.requestPlugin],
    example: 'data',
  },
  {
    id: 'load-plugin',
    title: 'Resolve and load a web plugin',
    caption:
      'The frontend’s host-loading callback resolves the Data visualizer ID, imports its web entry point, and registers it through the host plugin and tab service.',
    detail:
      'The frontend registers built-in plugins directly. External web plugins are imported from a catalog URL or module-provided tab URL, then registered too. Packaging and registration are separate from execution location; the plugins wiki describes external and installable plugins.',
    nodes: [...pluginNodes, 'plugins'],
    focus: ['plugins', 'hostPlugin'],
    channels: [connections.core],
    flows: [flows.pluginRequest, flows.pluginResponse, flows.pluginRegister],
    example: 'data',
  },
  {
    id: 'plugin-channel',
    title: 'Connect the visualization',
    caption:
      'The Python evaluator calls draw_data(pair(1, 2)) through its bundled Data visualizer adapter, which sends the pair over its channel. The externally loaded Data visualizer displays its two fields in the frontend.',
    detail:
      'The fixed example draw_data(pair(1, 2)) illustrates a reusable host visualization receiving evaluator-specific computation through a shared message format.',
    nodes: pluginNodes,
    focus: ['hostPlugin', 'runnerPlugin'],
    channels: [connections.core, connections.visual],
    flows: dataVisualizationFlows,
    example: 'data',
    showResult: true,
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
    channels: [connections.core, connections.visual, connections.moduleLookup],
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
    channels: [connections.core, connections.visual, connections.moduleLookup],
    flows: [flows.moduleRequest, flows.catalog, flows.catalogResponse, flows.moduleResponse],
    example: 'rune',
  },
  {
    id: 'module-load',
    title: 'Initialize the module exports',
    caption:
      'The directory supplies a URL. The runner downloads bundles/rune.js from a separate bundle resource, then registers and initializes its exports through the evaluator’s data interface.',
    detail:
      'The common data interface lets a module work without assuming the evaluator’s memory model. Some values pass directly; others use identifiers.',
    nodes: [...moduleNodes, 'moduleBundle'],
    focus: ['moduleBundle', 'module'],
    channels: [connections.core, connections.visual, connections.moduleLookup],
    flows: [flows.moduleFetch, flows.moduleBundle, flows.moduleRegister],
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
    channels: [connections.core, connections.visual, connections.moduleLookup],
    flows: [flows.moduleCall, flows.moduleReturn],
    example: 'rune',
  },
  {
    id: 'module-display',
    title: 'Load the Rune tab in the frontend',
    caption:
      'The rune module requests its declared Rune tab. The frontend resolves and imports tabs/Rune.js, registers the Rune tab, then receives heart data over the rune channel.',
    detail:
      'The runner loader supplies a loadTab callback. The host resolves the tab bundle separately from the module function bundle. Not every module needs a display.',
    nodes: [...moduleNodes, 'runeTab', 'tabBundle'],
    focus: ['module', 'runeTab'],
    channels: [connections.core, connections.visual, connections.moduleLookup],
    flows: [
      flows.moduleCall,
      flows.loadTab,
      flows.tabRequest,
      flows.tabResponse,
      flows.tabRegister,
      flows.runeDisplay,
    ],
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
    nodes: [
      ...moduleNodes,
      'runeTab',
      'tabBundle',
      'moduleBundle',
      'languages',
      'plugins',
      'modules',
      'bundle',
    ],
    focus: [],
    channels: [
      connections.core,
      connections.visual,
      connections.moduleLookup,
      connections.runeDisplay,
    ],
    flows: [],
    example: 'rune',
    showResult: true,
  },
];
