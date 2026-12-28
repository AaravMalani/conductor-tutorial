import type { NodeId, Point } from './model';
export type Bounds = Point & { width: number; height: number };
export type Frame = Bounds & {
  label: string;
  sub?: string;
  badge?: boolean;
  parent?: NodeId;
  textWidth?: number;
  plugin?: boolean;
};
export const WORLD = { width: 1100, height: 780 };
export const frames: Record<NodeId, Frame> = {
  moduleBundle: { x: 55, y: 135, width: 285, height: 50, label: 'bundles / rune.js', badge: true },
  tabBundle: { x: 375, y: 135, width: 310, height: 50, label: 'tabs / Rune.js', badge: true },
  frontend: { x: 55, y: 220, width: 400, height: 510, label: 'Frontend' },
  runner: { x: 675, y: 220, width: 400, height: 510, label: 'Runner · Web Worker' },
  languages: { x: 745, y: 65, width: 305, height: 55, label: 'Language Directory', badge: true },
  bundle: { x: 745, y: 135, width: 305, height: 50, label: 'py-slang / evaluator.js', badge: true },
  plugins: { x: 55, y: 65, width: 285, height: 55, label: 'Plugin Directory', badge: true },
  modules: { x: 375, y: 65, width: 310, height: 55, label: 'Module Directory', badge: true },
  evaluator: {
    x: 705,
    y: 245,
    width: 340,
    height: 70,
    label: 'Python evaluator',
    sub: 'Py2JS · evaluator.js',
    parent: 'runner',
  },
  module: {
    plugin: true,
    x: 705,
    y: 335,
    width: 340,
    height: 55,
    label: 'rune module',
    sub: 'external · bundle exports',
    parent: 'runner',
  },
  hostBridge: {
    plugin: true,
    x: 85,
    y: 405,
    width: 340,
    height: 60,
    label: 'Host bridge',
    sub: 'bundled · frontend / Conduit',
    parent: 'frontend',
  },
  runnerBridge: {
    plugin: true,
    x: 705,
    y: 405,
    width: 340,
    height: 60,
    label: 'Runner bridge',
    sub: 'bundled · evaluator.js / Conduit',
    parent: 'runner',
  },
  runeTab: {
    plugin: true,
    x: 85,
    y: 565,
    width: 340,
    height: 60,
    label: 'Rune tab',
    sub: 'external · Rune.js',
    textWidth: 190,
    parent: 'frontend',
  },
  hostPlugin: {
    plugin: true,
    x: 85,
    y: 485,
    width: 340,
    height: 60,
    label: 'Data visualizer',
    textWidth: 190,
    sub: 'external · web bundle',
    parent: 'frontend',
  },
  runnerPlugin: {
    plugin: true,
    x: 705,
    y: 485,
    width: 340,
    height: 60,
    label: 'Data visualizer adapter',
    sub: 'bundled · evaluator.js',
    parent: 'runner',
  },
  hostLoader: {
    plugin: true,
    x: 85,
    y: 645,
    width: 340,
    height: 60,
    label: 'Module loader',
    sub: 'bundled · frontend',
    parent: 'frontend',
  },
  runnerLoader: {
    plugin: true,
    x: 705,
    y: 645,
    width: 340,
    height: 60,
    label: 'Module loader',
    sub: 'bundled · evaluator.js',
    parent: 'runner',
  },
};
export const frontendContent = {
  code: { x: 85, y: 248, width: 340, height: 54 },
  run: { x: 85, y: 310, width: 72, height: 30 },
  output: { x: 85, y: 362, width: 340, height: 20 },
} satisfies Record<string, Bounds>;
export function labelBounds(frame: Frame): Bounds {
  if (!frame.parent && !frame.badge)
    return { x: frame.x, y: frame.y - 26, width: frame.label.length * 8.4, height: 20 };
  return {
    x: frame.x + (frame.badge ? 48 : 14),
    y: frame.y + (frame.badge ? (frame.height - 19) / 2 : 13),
    width: frame.badge ? frame.width - 62 : (frame.textWidth ?? frame.width - 28),
    height: 19,
  };
}
export function contentBounds(frame: Frame): Bounds {
  return {
    x: frame.x + 14,
    y: frame.y + 37,
    width: frame.textWidth ?? frame.width - 28,
    height: frame.height - 39,
  };
}
export function contains(outer: Bounds, inner: Bounds): boolean {
  return (
    inner.x >= outer.x &&
    inner.y >= outer.y &&
    inner.x + inner.width <= outer.x + outer.width &&
    inner.y + inner.height <= outer.y + outer.height
  );
}
export function overlaps(a: Bounds, b: Bounds): boolean {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export const visualizationContent: Bounds = {
  x: frames.hostPlugin.x + 230,
  y: frames.hostPlugin.y + (frames.hostPlugin.height - 25) / 2,
  width: 80,
  height: 25,
};

export const runeContent: Bounds = {
  x: frames.runeTab.x + 230,
  y: frames.runeTab.y + (frames.runeTab.height - 25) / 2,
  width: 80,
  height: 25,
};
