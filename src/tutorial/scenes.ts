export type Scene = {
  chapter: number;
  title: string;
  caption: string;
  detail: string;
  focus: string[];
  route?: string;
  packet?: string;
  code?: string;
  output?: boolean;
  visual?: boolean;
};
export const chapters = [
  { title: 'Connect the pieces', subtitle: 'Frontend → evaluator', start: 0 },
  { title: 'Follow a program', subtitle: 'Code → output', start: 5 },
  { title: 'Extend with plugins', subtitle: 'Channels → visualization', start: 9 },
  { title: 'Load a module', subtitle: 'Import → functions', start: 13 },
];
export const scenes: Scene[] = [
  {
    chapter: 0,
    title: 'It starts with a frontend.',
    caption:
      'A place to write code, run it, and see what happens. In Conductor, this environment is called the host.',
    detail:
      'The host owns the user interface and creates runners. We keep this frontend intentionally small: a fixed Python program and a Run button.',
    focus: ['frontend'],
  },
  {
    chapter: 0,
    title: 'Find the right evaluator.',
    caption:
      'The language catalog describes Python and the evaluators that can execute it. The frontend reads an entry-point URL.',
    detail:
      'Directories contain metadata, not evaluator code. Languages can offer multiple evaluators: compilers, interpreters, or virtual machines.',
    focus: ['frontend', 'languages'],
    route: 'language',
    packet: 'Python §2 · Py2JS',
  },
  {
    chapter: 0,
    title: 'Load code from another source.',
    caption:
      'The frontend fetches the Python evaluator bundle from py-slang. It can be hosted independently of the frontend.',
    detail:
      'Example entry point: https://source-academy.github.io/py-slang/Py2JsEvaluator2.js. The frontend fetches the bundle and creates a blob URL for its Worker.',
    focus: ['frontend', 'bundles'],
    route: 'bundle',
    packet: 'Evaluator bundle',
  },
  {
    chapter: 0,
    title: 'Give the evaluator a runner.',
    caption:
      'A browser Worker becomes the runner. Its startup code creates a Conduit and registers the core runner plugin, which constructs the evaluator.',
    detail:
      'Runner means execution environment; evaluator means the program that processes user code. Conductor’s initialise(Evaluator) helper wires up the runner side.',
    focus: ['runner', 'evaluator', 'runnerBridge'],
    route: 'boot',
    packet: 'initialise(Evaluator)',
  },
  {
    chapter: 0,
    title: 'Agree on a connection.',
    caption:
      'A Conduit on each side establishes protocol compatibility. Plugins attach to named, bidirectional channels.',
    detail:
      'The frontend awaits conduit.ready. This confirms framework compatibility, not that all optional plugins are loaded. Channels use MessagePorts; the lines here are a conceptual map.',
    focus: ['hostBridge', 'runnerBridge', 'channels'],
    route: 'handshake',
    packet: 'HELLO ↔ READY',
  },
  {
    chapter: 1,
    title: 'Run starts with a filename.',
    caption:
      'Press Run. The host sends an entry-point filename to the runner, rather than pushing the entire program in this first message.',
    detail:
      'The frontend calls hostPlugin.startEvaluator(entrypointFilePath). The core runner plugin forwards the ENTRY message to the evaluator.',
    focus: ['frontend', 'hostBridge', 'runnerBridge'],
    route: 'command',
    packet: 'ENTRY · /main.py',
  },
  {
    chapter: 1,
    title: 'The runner asks for the code.',
    caption:
      'The evaluator requests /main.py from the host. The frontend owns the files, so it answers with the program text.',
    detail:
      'BasicEvaluator.startEvaluator calls requestFile(entryPoint). Subsequent interactive REPL input can instead arrive as chunks. This tour follows the initial file.',
    focus: ['frontend', 'runnerBridge', 'evaluator'],
    route: 'file',
    packet: 'requestFile("/main.py")',
  },
  {
    chapter: 1,
    title: 'Python becomes execution.',
    caption:
      'The evaluator receives print(1 + 2). Py2JS compiles the Python program to JavaScript and runs it inside the worker.',
    detail:
      'Conductor does not prescribe how a language executes. Other py-slang evaluators use the CSE machine, bytecode, WebAssembly, or CPython via Pyodide.',
    focus: ['evaluator'],
    route: 'evaluate',
    packet: 'parse → compile → run',
  },
  {
    chapter: 1,
    title: 'Output finds its way home.',
    caption:
      'print sends the text “3” back to the frontend. Output, errors, and evaluation results are distinct message kinds.',
    detail:
      'Py2JS forwards output through sendOutput. This example uses print explicitly: a bare expression is not a visible final value in the Py2JS engine. Current Conductor carries tagged output on __stdio.',
    focus: ['evaluator', 'runnerBridge', 'hostBridge', 'frontend'],
    route: 'output',
    packet: 'output · "3"',
    output: true,
  },
  {
    chapter: 2,
    title: 'Plugins add capabilities.',
    caption:
      'The evaluator can register a runner-side plugin and request a matching host plugin. Python §2’s data visualizer is one example.',
    detail:
      'Plugins are also how core bridges and module loaders are implemented. Not every plugin has a visual interface, and not every plugin requires a pair.',
    focus: ['runnerPlugin', 'runnerBridge'],
    route: 'register',
    packet: 'registerPlugin',
  },
  {
    chapter: 2,
    title: 'Resolve, load, then register.',
    caption:
      'The host resolves the requested plugin ID, loads its web bundle, and registers it with the Conduit and tab service.',
    detail:
      'The frontend first checks built-in plugins. External web plugins resolve through the plugin catalog or a module-provided tab URL. The catalog’s location is configurable.',
    focus: ['plugins', 'hostPlugin', 'hostBridge'],
    route: 'plugin',
    packet: 'ID → web bundle → plugin',
  },
  {
    chapter: 2,
    title: 'A channel connects the feature.',
    caption:
      'The two plugin pieces attach to an agreed channel. Structured data travels from the runner to a tiny frontend visualization.',
    detail:
      'Conceptual example: draw_data(pair(1, 2)). Py2JS registers its data-visualizer runner plugin and requests the host counterpart for chapter 2 onward.',
    focus: ['hostPlugin', 'runnerPlugin', 'channels'],
    route: 'visual',
    packet: 'structured data',
    code: 'draw_data(pair(1, 2))',
    visual: true,
  },
  {
    chapter: 2,
    title: 'Not everything is downloaded.',
    caption:
      'External plugins arrive as bundles. Installable plugins are dependencies built into a host or runner. Both still need registration.',
    detail:
      'Packaging and execution location are separate choices. A plugin can run on the host or runner; its implementation may be bundled into that environment or loaded dynamically.',
    focus: ['hostPlugin', 'runnerPlugin', 'bundles'],
    route: 'packaging',
    packet: 'built-in or external',
  },
  {
    chapter: 3,
    title: 'An import asks for a module.',
    caption:
      'A module gives the Python program extra functions. The evaluator asks its runner-side module loader for the named module.',
    detail:
      'This tour covers Source Academy modules, not local Python files or PyPI packages. Their loading mechanisms are different. The module-loader pair is itself implemented as plugins.',
    focus: ['evaluator', 'runnerLoader'],
    route: 'import',
    packet: 'requestModule(name)',
    code: 'from rune import heart, show\nshow(heart)',
  },
  {
    chapter: 3,
    title: 'The host resolves the location.',
    caption:
      'The runner loader sends a module request to the host loader. The host consults its module catalog and returns a bundle URL and declared tabs.',
    detail:
      'The host loader reads modules.json. It derives bundles/<moduleName>.js and returns the module’s tab names over the module-loader channel.',
    focus: ['hostLoader', 'runnerLoader', 'modules'],
    route: 'resolve',
    packet: 'module URL + tabs',
  },
  {
    chapter: 3,
    title: 'Load functions into the language.',
    caption:
      'The runner imports the bundle, registers it with the evaluator data interface, and initializes its exports. Python can now call those functions.',
    detail:
      'Conductor modules are specialized plugins. The data interface lets modules work with values without assuming how an evaluator represents them. Some values cross as identifiers.',
    focus: ['module', 'evaluator', 'runnerLoader'],
    route: 'module',
    packet: 'import → register → initialise',
  },
  {
    chapter: 3,
    title: 'A module can open a display.',
    caption:
      'When needed, the module requests one of its declared host tabs. A function call can then produce a visual response in the frontend.',
    detail:
      'The runner loader supplies a loadTab callback. The host resolves module tab bundles separately from module function bundles. Not every module needs a display.',
    focus: ['module', 'hostPlugin', 'hostLoader'],
    route: 'moduleTab',
    packet: 'loadTab → host plugin',
    visual: true,
  },
  {
    chapter: 3,
    title: 'One interface. Independent pieces.',
    caption:
      'The frontend hosts the experience. Evaluators execute programs. Modules expose functions. Plugins connect capabilities through Conductor channels.',
    detail:
      'This is a conceptual, source-informed simulation. It does not download or execute remote evaluator code. Replay any chapter to follow one path through the architecture.',
    focus: ['all'],
    output: true,
    visual: true,
  },
];
export const references = [
  [
    'Conductor · framework & protocol',
    'https://github.com/source-academy/conductor/blob/0022adeb7b8c95485804976ee741980e5c484418/docs/development.md',
  ],
  [
    'Frontend · creating a runner',
    'https://github.com/source-academy/frontend/blob/63bbd8c547916dfc4c02399a5c4ea6b07c313d4f/src/features/conductor/createConductor.ts',
  ],
  [
    'py-slang · Py2JS evaluator',
    'https://github.com/source-academy/py-slang/blob/f6b7406aea837b1526badecba1ace49677e5489f/src/conductor/Py2JsEvaluator.ts',
  ],
  [
    'Plugins · module loader',
    'https://github.com/source-academy/plugins/blob/7b21b319598450f8cc46d28247a8e24808b60dd1/src/runner/module-loader/src/index.ts',
  ],
  ['Plugins wiki · concepts', 'https://github.com/source-academy/plugins/wiki'],
];
