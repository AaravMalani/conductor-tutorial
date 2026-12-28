import { frames, frontendContent, labelBounds, overlaps, WORLD, type Bounds } from './layout';
import type { Flow, NodeId, Point } from './model';
import { routeConnection } from './routing';
export function pathLength(points: number[]): number {
  let total = 0;
  for (let i = 2; i < points.length; i += 2)
    total += Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
  return total;
}
export function pointOnPath(points: number[], fraction: number): Point {
  let remaining = pathLength(points) * Math.max(0, Math.min(1, fraction));
  for (let i = 2; i < points.length; i += 2) {
    const length = Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
    if (remaining <= length) {
      const ratio = length ? remaining / length : 0;
      return {
        x: points[i - 2] + (points[i] - points[i - 2]) * ratio,
        y: points[i - 1] + (points[i + 1] - points[i - 1]) * ratio,
      };
    }
    remaining -= length;
  }
  return { x: points.at(-2)!, y: points.at(-1)! };
}
export function trimPath(points: number[], fraction: number): number[] {
  if (fraction >= 1) return points;
  const result = points.slice(0, 2);
  let remaining = pathLength(points) * Math.max(0, fraction);
  for (let i = 2; i < points.length; i += 2) {
    const length = Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
    if (remaining < length) {
      const ratio = length ? remaining / length : 0;
      result.push(
        points[i - 2] + (points[i] - points[i - 2]) * ratio,
        points[i - 1] + (points[i + 1] - points[i - 1]) * ratio,
      );
      return result;
    }
    result.push(points[i], points[i + 1]);
    remaining -= length;
  }
  return result;
}
export const reversePath = (points: number[]): number[] => {
  const result: number[] = [];
  for (let i = points.length - 2; i >= 0; i -= 2) result.push(points[i], points[i + 1]);
  return result;
};
export type RoutedFlow = { flow: Flow; points: number[] };
export function routeFlows(flows: Flow[], nodes: NodeId[]): RoutedFlow[] {
  const cache = new Map<string, number[]>();
  return flows.map((flow) => {
    let points = cache.get(flow.connection.id);
    if (!points) {
      points = routeConnection(flow.connection, nodes);
      cache.set(flow.connection.id, points);
    }
    return { flow, points };
  });
}
export type FlowPresentation = {
  phase?: Flow;
  connections: {
    id: string;
    points: number[];
    active: boolean;
    bidirectional: boolean;
    kind: Flow['connection']['kind'];
  }[];
  payload?: Bounds & { text: string };
};
/** A deterministic frame: new connections grow once; response labels reuse the same path in reverse. */
export function presentFlows(
  routed: RoutedFlow[],
  progress: number,
  nodes: NodeId[],
): FlowPresentation {
  if (!routed.length) return { connections: [] };
  const index = Math.min(routed.length - 1, Math.floor(progress * routed.length));
  const { flow, points } = routed[index];
  const local = progress === 1 ? 1 : progress * routed.length - index;
  const existed = routed
    .slice(0, index)
    .some((item) => item.flow.connection.id === flow.connection.id);
  const growth = existed ? 1 : Math.min(1, local / 0.6);
  const oriented = flow.direction === 'reverse' ? reversePath(points) : points;
  const latest = new Map<string, RoutedFlow>();
  for (const item of routed.slice(0, index + 1)) latest.set(item.flow.connection.id, item);
  const connections = [...latest].map(([id, item]) => ({
    id,
    points:
      id === flow.connection.id && growth < 1
        ? trimPath(oriented, growth)
        : item.flow.direction === 'reverse'
          ? reversePath(item.points)
          : item.points,
    active: id === flow.connection.id,
    bidirectional:
      item.flow.connection.bidirectional && (id !== flow.connection.id || growth === 1),
    kind: item.flow.connection.kind,
  }));
  const labelWidth = flow.payload.length * 7.3 + 16;
  const occupied = [
    ...nodes.filter((id) => frames[id].parent || frames[id].badge).map((id) => frames[id]),
    ...nodes
      .filter((id) => !frames[id].parent && !frames[id].badge)
      .map((id) => labelBounds(frames[id])),
    ...Object.values(frontendContent),
  ];
  const boxAt = (fraction: number) => {
    const point = pointOnPath(oriented, fraction);
    return {
      x: point.x - labelWidth / 2,
      y: point.y - 10,
      width: labelWidth,
      height: 20,
      text: flow.payload,
    };
  };
  const safe = (box: Bounds) =>
    box.x >= 0 &&
    box.y >= 0 &&
    box.x + box.width <= WORLD.width &&
    box.y + box.height <= WORLD.height &&
    !occupied.some((item) => overlaps(box, item));
  let payload = boxAt(existed ? local : Math.min(1, local / 0.8));
  if (progress === 1) {
    const options = Array.from({ length: 99 }, (_, i) => (i + 1) / 100).sort(
      (a, b) => Math.abs(a - 0.5) - Math.abs(b - 0.5),
    );
    const fraction = options.find((value) => safe(boxAt(value)));
    if (fraction === undefined) return { phase: flow, connections };
    payload = boxAt(fraction);
  }
  return { phase: flow, connections, payload: safe(payload) ? payload : undefined };
}
