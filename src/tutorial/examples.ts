import type { ExampleId, Flow, NodeId } from './model';
import { flows } from './geometry';
export type Example = {
  code: string;
  caption: string;
  result: string;
  resultKind: 'stdout' | 'visualization';
  visualization?: 'pair' | 'rune';
  nodes: NodeId[];
  flows: Flow[];
};
export const coreNodes: NodeId[] = [
  'frontend',
  'runner',
  'evaluator',
  'hostBridge',
  'runnerBridge',
];
export const pluginNodes: NodeId[] = [...coreNodes, 'hostPlugin', 'runnerPlugin'];
export const moduleLoaderNodes: NodeId[] = [...coreNodes, 'hostLoader', 'runnerLoader'];
export const moduleNodes: NodeId[] = [...moduleLoaderNodes, 'module'];
export const examples: Record<ExampleId, Example> = {
  arithmetic: {
    code: 'print(1 + 2)',
    caption:
      'The evaluator runs the fixed Python program and sends the output back to the frontend.',
    result: '3',
    resultKind: 'stdout',
    nodes: coreNodes,
    flows: [
      flows.entry,
      flows.fileRequest,
      flows.fileResponse,
      flows.evaluate,
      flows.evaluatorOutput,
      flows.output,
      flows.renderOutput,
    ],
  },
  data: {
    code: 'draw_data(pair(1, 2))',
    caption:
      'The same program stays in view: the runner plugin sends pair data to the web visualization.',
    result: 'pair(1, 2)',
    visualization: 'pair',
    resultKind: 'visualization',
    nodes: pluginNodes,
    flows: [flows.entry, flows.visual],
  },
  rune: {
    code: 'from rune import heart, show\nshow(heart)',
    caption:
      'The same module example imports rune, calls show(heart), and opens its frontend display.',
    result: 'rune: heart',
    visualization: 'rune',
    resultKind: 'visualization',
    nodes: [...moduleNodes, 'modules', 'hostPlugin', 'tabBundle'],
    flows: [
      flows.import,
      flows.moduleRequest,
      flows.moduleResponse,
      flows.moduleBundle,
      flows.moduleCall,
      flows.loadTab,
      flows.tabRequest,
      flows.tabResponse,
      flows.tabRegister,
      flows.runeDisplay,
    ],
  },
};
