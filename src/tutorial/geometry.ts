import type { Flow, NodeId } from './model';
export const WORLD = { width: 1100, height: 590 };
export type Frame = {
  x: number;
  y: number;
  width: number;
  height: number;
  label: string;
  sub?: string;
  badge?: boolean;
};
export const frames: Record<NodeId, Frame> = {
  frontend: { x: 65, y: 205, width: 320, height: 265, label: 'Frontend', sub: 'host' },
  languages: { x: 735, y: 95, width: 285, height: 52, label: 'Language Directory', badge: true },
  bundle: { x: 735, y: 20, width: 285, height: 48, label: 'py-slang / evaluator.js', badge: true },
  runner: { x: 675, y: 205, width: 360, height: 340, label: 'Runner', sub: 'web worker' },
  evaluator: { x: 695, y: 230, width: 320, height: 60, label: 'Python evaluator', sub: 'Py2JS' },
  hostBridge: { x: 85, y: 395, width: 130, height: 48, label: 'Host bridge' },
  runnerBridge: { x: 695, y: 395, width: 145, height: 48, label: 'Runner bridge' },
  hostPlugin: { x: 235, y: 395, width: 130, height: 48, label: 'Web plugin' },
  runnerPlugin: { x: 860, y: 395, width: 155, height: 48, label: 'Runner plugin' },
  plugins: { x: 65, y: 95, width: 270, height: 52, label: 'Plugin Directory', badge: true },
  modules: { x: 385, y: 95, width: 270, height: 52, label: 'Module Directory', badge: true },
  hostLoader: { x: 85, y: 486, width: 150, height: 48, label: 'Module loader', sub: 'host' },
  runnerLoader: { x: 860, y: 478, width: 155, height: 48, label: 'Module loader', sub: 'runner' },
  module: { x: 860, y: 315, width: 155, height: 55, label: 'rune module', sub: 'exports + values' },
};
const flow = (
  id: string,
  label: string,
  points: number[],
  kind: Flow['kind'] = 'message',
): Flow => ({ id, label, points, kind });
export const flows = {
  languageRequest: flow(
    'language-request',
    'request directory.json',
    [385, 250, 540, 250, 540, 121, 735, 121],
    'fetch',
  ),
  languageResponse: flow(
    'language-response',
    'languages + evaluator URLs',
    [735, 137, 565, 137, 565, 275, 385, 275],
    'fetch',
  ),
  evaluatorRequest: flow(
    'evaluator-request',
    'fetch evaluator entry point',
    [385, 250, 590, 250, 590, 44, 735, 44],
    'fetch',
  ),
  evaluatorResponse: flow(
    'evaluator-response',
    'Python evaluator bundle',
    [735, 58, 615, 58, 615, 285, 385, 285],
    'fetch',
  ),
  boot: flow(
    'boot',
    'create Worker · initialise(Evaluator)',
    [385, 315, 550, 315, 550, 260, 695, 260],
    'register',
  ),
  hello: flow('hello', 'HELLO', [215, 420, 695, 420]),
  ready: flow('ready', 'READY', [695, 445, 215, 445]),
  entry: flow('entry', 'ENTRY /main.py', [215, 420, 460, 420, 460, 419, 695, 419]),
  fileRequest: flow(
    'file-request',
    'requestFile /main.py',
    [695, 409, 450, 409, 450, 315, 385, 315],
  ),
  fileResponse: flow('file-response', 'print(1 + 2)', [385, 335, 475, 335, 475, 260, 695, 260]),
  evaluate: flow(
    'evaluate',
    'parse → compile → run',
    [710, 290, 710, 335, 810, 335, 810, 290],
    'call',
  ),
  output: flow('output', 'output "3"', [695, 419, 510, 419, 510, 365, 385, 365]),
  registerRunner: flow(
    'register-runner',
    'registerPlugin',
    [930, 290, 950, 290, 950, 395],
    'register',
  ),
  requestPlugin: flow(
    'request-plugin',
    'hostLoadPlugin(id)',
    [860, 420, 610, 420, 610, 555, 150, 555, 150, 443],
  ),
  pluginRequest: flow('plugin-request', 'resolve web entry point', [300, 395, 300, 147], 'fetch'),
  pluginResponse: flow(
    'plugin-response',
    'load + register web plugin',
    [325, 147, 350, 147, 350, 395],
    'fetch',
  ),
  visual: flow('visual', 'structured data', [860, 430, 600, 430, 600, 560, 300, 560, 300, 443]),
  package: flow(
    'package',
    'installed dependency → register',
    [1000, 290, 1055, 290, 1055, 420, 1015, 420],
    'register',
  ),
  import: flow('import', 'requestModule("rune")', [990, 290, 1050, 290, 1050, 502, 1015, 502]),
  moduleRequest: flow(
    'module-request',
    'resolve module name',
    [860, 502, 550, 502, 550, 510, 235, 510],
  ),
  catalog: flow(
    'catalog',
    'lookup module URL + tabs',
    [160, 486, 160, 175, 520, 175, 520, 147],
    'fetch',
  ),
  moduleResponse: flow(
    'module-response',
    'bundle URL + declared tabs',
    [235, 525, 570, 525, 570, 514, 860, 514],
  ),
  moduleBundle: flow(
    'module-bundle',
    'import → register → initialise',
    [650, 147, 650, 180, 1080, 180, 1080, 340, 1015, 340],
    'fetch',
  ),
  moduleCall: flow(
    'module-call',
    'show(heart) · data interface',
    [815, 290, 815, 342, 860, 342],
    'call',
  ),
  moduleReturn: flow('module-return', 'module value', [860, 358, 790, 358, 790, 290], 'call'),
  loadTab: flow(
    'load-tab',
    'loadTab → host plugin',
    [860, 350, 585, 350, 585, 575, 300, 575, 300, 443],
  ),
};
