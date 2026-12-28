import type { Connection, ExampleId, Flow, NodeId } from './model';
import { connections, flows } from './geometry';
export type Example = {
  code: string;
  caption: string;
  result: string;
  resultKind: 'stdout' | 'visualization';
  visualization?: 'pair' | 'rune';
  nodes: NodeId[];
  flows: Flow[];
  channels: Connection[];
};
export const coreNodes: NodeId[] = [
  'frontend',
  'runner',
  'evaluator',
  'hostBridge',
  'runnerBridge',
];
export const pluginNodes: NodeId[] = [...coreNodes, 'hostPlugin', 'runnerPlugin'];
export const moduleLoaderNodes: NodeId[] = [...pluginNodes, 'hostLoader', 'runnerLoader'];
export const moduleNodes: NodeId[] = [...moduleLoaderNodes, 'module'];
export const dataVisualizationFlows: Flow[] = [flows.drawData, flows.visual];
export const examples: Record<ExampleId, Example> = {
  arithmetic: {
    code: 'print(1 + 2)',
    caption:
      'The evaluator runs the fixed Python program and sends the output back to the frontend.',
    result: '3',
    resultKind: 'stdout',
    channels: [connections.core],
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
    channels: [connections.core, connections.visual],
    resultKind: 'visualization',
    nodes: pluginNodes,
    flows: [flows.entry, ...dataVisualizationFlows],
  },
  rune: {
    code: 'from rune import heart, show\nshow(heart)',
    caption:
      'The same module example imports rune, calls show(heart), and opens its frontend display.',
    result: 'rune: heart',
    visualization: 'rune',
    channels: [connections.core, connections.visual, connections.moduleLookup],
    resultKind: 'visualization',
    nodes: [...moduleNodes, 'modules', 'runeTab', 'tabBundle', 'moduleBundle'],
    flows: [
      flows.import,
      flows.moduleRequest,
      flows.moduleResponse,
      flows.moduleFetch,
      flows.moduleBundle,
      flows.moduleRegister,
      flows.moduleCall,
      flows.loadTab,
      flows.tabRequest,
      flows.tabResponse,
      flows.tabRegister,
      flows.runeDisplay,
    ],
  },
};
