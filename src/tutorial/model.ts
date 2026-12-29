export type Point = { x: number; y: number };
export type NodeId =
  | 'frontend'
  | 'languages'
  | 'bundle'
  | 'runner'
  | 'evaluator'
  | 'hostBridge'
  | 'runnerBridge'
  | 'hostPlugin'
  | 'runnerPlugin'
  | 'plugins'
  | 'modules'
  | 'hostLoader'
  | 'runnerLoader'
  | 'module'
  | 'tabBundle'
  | 'moduleBundle'
  | 'runeTab';
export type PortSide = 'left' | 'right' | 'top' | 'bottom';
export type Endpoint = { node: NodeId; side: PortSide; fraction?: number; content?: 'output' };
export type Connection = {
  id: string;
  from: Endpoint;
  to: Endpoint;
  kind: 'fetch' | 'message' | 'register' | 'call';
  bidirectional: boolean;
  persistent?: boolean;
};
export type Flow = {
  id: string;
  label: string;
  payload: string;
  connection: Connection;
  direction: 'forward' | 'reverse';
  kind?: Connection['kind'];
  arrivals?: NodeId[];
};
export type ExampleId = 'arithmetic' | 'data' | 'rune';
export type Slide = {
  id: string;
  title: string;
  caption: string;
  detail: string;
  nodes: NodeId[];
  focus: NodeId[];
  flows: Flow[];
  example: ExampleId;
  showResult?: boolean;
  channels?: Connection[];
};
export type Theme = {
  background: string;
  text: string;
  muted: string;
  line: string;
  accent: string;
};
export const themes: Record<'light' | 'dark', Theme> = {
  light: {
    background: '#ffffff',
    text: '#222222',
    muted: '#666666',
    line: '#999999',
    accent: '#617d9f',
  },
  dark: {
    background: '#000000',
    text: '#eeeeee',
    muted: '#a6a6a6',
    line: '#777777',
    accent: '#8da9c9',
  },
};
