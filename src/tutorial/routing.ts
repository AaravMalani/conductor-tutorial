import { frames, frontendContent, labelBounds, WORLD, type Bounds } from './layout';
import type { Connection, Endpoint, NodeId, Point } from './model';
// A 20px payload can travel through the clearance between adjacent component bounds.
const CLEARANCE = 10;
const STUB = 10;
export function dock(endpoint: Endpoint): Point {
  const frame = endpoint.content ? frontendContent[endpoint.content] : frames[endpoint.node];
  const fraction = endpoint.fraction ?? 0.5;
  if (!Number.isFinite(fraction) || fraction < 0 || fraction > 1)
    throw new Error(`Invalid docking fraction for ${endpoint.node}`);
  if (endpoint.side === 'left' || endpoint.side === 'right')
    return {
      x: frame.x + (endpoint.side === 'right' ? frame.width : 0),
      y: frame.y + frame.height * fraction,
    };
  return {
    x: frame.x + frame.width * fraction,
    y: frame.y + (endpoint.side === 'bottom' ? frame.height : 0),
  };
}
const outside = (endpoint: Endpoint): Point => {
  const point = dock(endpoint);
  const vector = { left: [-1, 0], right: [1, 0], top: [0, -1], bottom: [0, 1] }[endpoint.side];
  return { x: point.x + vector[0] * STUB, y: point.y + vector[1] * STUB };
};
export function segmentCrosses(a: Point, b: Point, box: Bounds): boolean {
  if (a.x === b.x)
    return (
      a.x > box.x &&
      a.x < box.x + box.width &&
      Math.max(a.y, b.y) > box.y &&
      Math.min(a.y, b.y) < box.y + box.height
    );
  if (a.y === b.y)
    return (
      a.y > box.y &&
      a.y < box.y + box.height &&
      Math.max(a.x, b.x) > box.x &&
      Math.min(a.x, b.x) < box.x + box.width
    );
  throw new Error('Connections must be orthogonal');
}
export function obstaclesFor(connection: Connection, nodes: NodeId[]): Bounds[] {
  const parents = new Set([frames[connection.from.node].parent, frames[connection.to.node].parent]);
  return [
    ...nodes.filter((id) => !parents.has(id)).map((id) => frames[id]),
    ...nodes
      .filter((id) => !frames[id].parent && !frames[id].badge)
      .map((id) => labelBounds(frames[id])),
    ...Object.entries(frontendContent)
      .filter(([id]) => id !== connection.from.content && id !== connection.to.content)
      .map(([, bounds]) => bounds),
  ];
}
const simplify = (points: Point[]): Point[] =>
  points.filter((point, index) => {
    const previous = points[index - 1];
    const next = points[index + 1];
    if (previous && point.x === previous.x && point.y === previous.y) return false;
    return (
      !previous ||
      !next ||
      !(
        (previous.x === point.x && point.x === next.x) ||
        (previous.y === point.y && point.y === next.y)
      )
    );
  });
/** Routes between docking ports on an orthogonal visibility grid, with a penalty for extra bends. */
export function routeConnection(connection: Connection, nodes: NodeId[]): number[] {
  const start = outside(connection.from),
    end = outside(connection.to);
  const obstacles = obstaclesFor(connection, nodes).map((box) => ({
    x: box.x - CLEARANCE,
    y: box.y - CLEARANCE,
    width: box.width + CLEARANCE * 2,
    height: box.height + CLEARANCE * 2,
  }));
  const xs = [
    ...new Set([
      start.x,
      end.x,
      16,
      WORLD.width - 16,
      ...obstacles.flatMap((box) => [box.x, box.x + box.width]),
    ]),
  ].sort((a, b) => a - b);
  const ys = [
    ...new Set([
      start.y,
      end.y,
      16,
      WORLD.height - 16,
      ...obstacles.flatMap((box) => [box.y, box.y + box.height]),
    ]),
  ].sort((a, b) => a - b);
  type Entry = {
    x: number;
    y: number;
    direction: number;
    cost: number;
    score: number;
    key: string;
  };
  const key = (x: number, y: number, direction: number) => `${x},${y},${direction}`;
  const first: Entry = {
    x: xs.indexOf(start.x),
    y: ys.indexOf(start.y),
    direction: connection.from.side === 'left' || connection.from.side === 'right' ? 1 : 2,
    cost: 0,
    score: 0,
    key: '',
  };
  first.key = key(first.x, first.y, first.direction);
  const queue = [first];
  const costs = new Map([[first.key, 0]]);
  const previous = new Map<string, Entry>();
  let found: Entry | undefined;
  while (queue.length) {
    queue.sort((a, b) => b.score - a.score);
    const current = queue.pop()!;
    if (current.cost !== costs.get(current.key)) continue;
    if (xs[current.x] === end.x && ys[current.y] === end.y) {
      found = current;
      break;
    }
    for (const [dx, dy, direction] of [
      [-1, 0, 1],
      [1, 0, 1],
      [0, -1, 2],
      [0, 1, 2],
    ]) {
      const x = current.x + dx,
        y = current.y + dy;
      if (x < 0 || x >= xs.length || y < 0 || y >= ys.length) continue;
      const a = { x: xs[current.x], y: ys[current.y] },
        b = { x: xs[x], y: ys[y] };
      if (obstacles.some((box) => segmentCrosses(a, b, box))) continue;
      const endDirection = connection.to.side === 'left' || connection.to.side === 'right' ? 1 : 2;
      const endBend = b.x === end.x && b.y === end.y && direction !== endDirection ? 24 : 0;
      const cost =
        current.cost +
        endBend +
        Math.abs(a.x - b.x) +
        Math.abs(a.y - b.y) +
        (current.direction && current.direction !== direction ? 24 : 0);
      const nextKey = key(x, y, direction);
      if (cost >= (costs.get(nextKey) ?? Infinity)) continue;
      costs.set(nextKey, cost);
      previous.set(nextKey, current);
      queue.push({
        x,
        y,
        direction,
        cost,
        score: cost + Math.abs(b.x - end.x) + Math.abs(b.y - end.y),
        key: nextKey,
      });
    }
  }
  if (!found) throw new Error(`No clear route for connection ${connection.id}`);
  const path: Point[] = [];
  let current: Entry | undefined = found;
  while (current) {
    path.unshift({ x: xs[current.x], y: ys[current.y] });
    current = previous.get(current.key);
  }
  return simplify([dock(connection.from), ...path, dock(connection.to)]).flatMap((point) => [
    point.x,
    point.y,
  ]);
}
