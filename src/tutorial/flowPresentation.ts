import type { Connection, Flow, NodeId } from './model';
import { routeConnection } from './routing';
import { reversePath, trimPath } from './pathGeometry';
import { presentPayload, type PayloadPresentation } from './payloadPresentation';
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
  payload?: PayloadPresentation;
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
    kind: id === flow?.connection.id ? (flow.kind ?? item.connection.kind) : item.connection.kind,
  }));
  if (!flow) return { connections };
  const payload = presentPayload(
    oriented,
    flow.payload,
    local,
    progress === 1,
    nodes,
    connections
      .filter((connection) => connection.id !== flow.connection.id)
      .map((connection) => connection.points),
  );
  return { phase: flow, connections, payload };
}
