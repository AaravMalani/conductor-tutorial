import { frames, frontendContent, labelBounds, overlaps, WORLD, type Bounds } from './layout';
import type { Connection, Flow, NodeId } from './model';
import { routeConnection, segmentCrosses } from './routing';
import { pointOnPath, reversePath, trimPath } from './pathGeometry';
import { animationFrame } from './playback';
export { pathLength, reversePath } from './pathGeometry';
export type RoutedConnection = { connection: Connection; points: number[] };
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
export function routeChannels(channels: Connection[], nodes: NodeId[]): RoutedConnection[] {
  return channels.map((connection) => ({ connection, points: routeConnection(connection, nodes) }));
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
/** Channels remain bidirectional; only the current transient operation is drawn alongside them. */
export function presentFlows(
  routed: RoutedFlow[],
  progress: number,
  nodes: NodeId[],
  channels: RoutedConnection[] = [],
): FlowPresentation {
  const { index, local } = animationFrame(routed, progress);
  const current = routed[index];
  const live = new Map(channels.map((item) => [item.connection.id, item]));
  for (const item of routed.slice(0, index + 1))
    if (item.flow.connection.persistent)
      live.set(item.flow.connection.id, { connection: item.flow.connection, points: item.points });
  if (current)
    live.set(current.flow.connection.id, {
      connection: current.flow.connection,
      points: current.points,
    });
  const flow = current?.flow;
  const points = current?.points ?? [];
  const oriented = flow?.direction === 'reverse' ? reversePath(points) : points;
  const existed =
    Boolean(flow?.connection.persistent) ||
    routed.slice(0, index).some((item) => item.flow.connection.id === flow?.connection.id);
  const connections = [...live].map(([id, item]) => ({
    id,
    points:
      id === flow?.connection.id ? (existed ? oriented : trimPath(oriented, local)) : item.points,
    active: id === flow?.connection.id && progress < 1,
    bidirectional:
      (item.connection.bidirectional &&
        (item.connection.persistent || id !== flow?.connection.id || existed || local === 1)) ||
      false,
    kind: item.connection.kind,
  }));
  if (!flow) return { connections };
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
    !occupied.some((item) => overlaps(box, item)) &&
    !connections
      .filter((connection) => connection.id !== flow.connection.id)
      .some((connection) => {
        for (let i = 2; i < connection.points.length; i += 2)
          if (
            segmentCrosses(
              { x: connection.points[i - 2], y: connection.points[i - 1] },
              { x: connection.points[i], y: connection.points[i + 1] },
              box,
            )
          )
            return true;
        return false;
      });
  let payload = boxAt(local);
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
