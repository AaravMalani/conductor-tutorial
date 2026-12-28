import { test, expect } from '@playwright/test';
import { scenes } from '../src/tutorial/scenes';
import { examples } from '../src/tutorial/examples';
import { connections, flows } from '../src/tutorial/geometry';
import { dock, obstaclesFor, routeConnection, segmentCrosses } from '../src/tutorial/routing';
import {
  pathLength,
  presentFlows,
  reversePath,
  routeFlows,
  routeChannels,
} from '../src/tutorial/flowPresentation';
import { pathCrossings } from '../src/tutorial/pathGeometry';
import { visibleNodes } from '../src/tutorial/nodeVisibility';
import type { NodeId } from '../src/tutorial/model';

for (const scenario of [
  ...scenes.map((scene) => ({
    name: scene.id,
    nodes: scene.nodes,
    flows: scene.flows,
    channels: scene.channels ?? [],
  })),
  ...Object.entries(examples).map(([name, example]) => ({
    name: `Run ${name}`,
    nodes: example.nodes,
    flows: example.flows,
    channels: example.channels,
  })),
]) {
  test(`connections dock correctly and avoid occupied areas: ${scenario.name}`, () => {
    const routed = routeFlows(scenario.flows, scenario.nodes);
    for (const { flow, points } of routed) {
      expect(scenario.nodes).toContain(flow.connection.from.node);
      expect(scenario.nodes).toContain(flow.connection.to.node);
      const from = dock(flow.connection.from),
        to = dock(flow.connection.to);
      expect(points.slice(0, 2)).toEqual([from.x, from.y]);
      expect(points.slice(-2)).toEqual([to.x, to.y]);
      expect(points.every(Number.isFinite)).toBe(true);
      for (let i = 2; i < points.length; i += 2) {
        const a = { x: points[i - 2], y: points[i - 1] },
          b = { x: points[i], y: points[i + 1] };
        for (const obstacle of obstaclesFor(flow.connection, scenario.nodes))
          expect(
            segmentCrosses(a, b, obstacle),
            `${flow.id} crosses ${JSON.stringify(obstacle)}`,
          ).toBe(false);
      }
    }
    const channels = routeChannels(scenario.channels, scenario.nodes);
    const presentation = presentFlows(routed, 1, scenario.nodes, channels);
    for (const progress of [0, 0.1, 0.25, 0.4, 0.6, 0.8, 1]) {
      const frame = presentFlows(
        routed,
        progress,
        visibleNodes(scenario.nodes, routed, progress),
        channels,
      );
      if (progress === 1 && frame.payload) {
        for (const connection of frame.connections.filter(
          (connection) => connection.id !== frame.phase?.connection.id,
        ))
          for (let i = 2; i < connection.points.length; i += 2)
            expect(
              segmentCrosses(
                { x: connection.points[i - 2], y: connection.points[i - 1] },
                { x: connection.points[i], y: connection.points[i + 1] },
                frame.payload,
              ),
            ).toBe(false);
      }
      for (let a = 0; a < frame.connections.length; a++)
        for (let b = a + 1; b < frame.connections.length; b++) {
          const first = frame.connections[a],
            second = frame.connections[b];
          expect(
            pathsOverlap(first.points, second.points),
            `${first.id} overlaps ${second.id} at ${progress}`,
          ).toBe(false);
        }
    }
    expect(new Set(presentation.connections.map((connection) => connection.id)).size).toBe(
      presentation.connections.length,
    );
  });
}
test('request and response reuse one bidirectional connection and reversed docking points', () => {
  expect(flows.languageRequest.connection).toBe(flows.languageResponse.connection);
  expect(flows.requestPlugin.connection).toBe(connections.core);
  expect(flows.evaluatorRequest.connection).toBe(flows.evaluatorResponse.connection);
  const nodes: NodeId[] = ['frontend', 'languages'];
  const routed = routeFlows([flows.languageRequest, flows.languageResponse], nodes);
  const early = presentFlows(routed, 0.1, nodes),
    later = presentFlows(routed, 0.2, nodes),
    response = presentFlows(routed, 0.75, nodes);
  expect(pathLength(early.connections[0].points)).toBeLessThan(
    pathLength(later.connections[0].points),
  );
  expect(response.connections).toHaveLength(1);
  expect(response.connections[0].bidirectional).toBe(true);
  expect(reversePath(reversePath(routed[0].points))).toEqual(routed[0].points);
  expect(presentFlows(routed, 1, nodes).payload?.text).toBe('Python evaluator URL');
});
test('route checks detect an intentionally obstructed line and reject diagonal segments', () => {
  expect(
    segmentCrosses({ x: 0, y: 10 }, { x: 100, y: 10 }, { x: 40, y: 0, width: 20, height: 20 }),
  ).toBe(true);
  expect(() =>
    segmentCrosses({ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 0, y: 0, width: 20, height: 20 }),
  ).toThrow('orthogonal');
  expect(
    routeConnection(connections.core, ['frontend', 'runner', 'hostBridge', 'runnerBridge']),
  ).toBeTruthy();
});

test('one physical node pair has one connection definition', () => {
  const pairs = Object.values(connections).map((connection) =>
    [connection.from.node, connection.to.node].sort().join(':'),
  );
  expect(new Set(pairs).size).toBe(pairs.length);
  expect(() => dock({ node: 'frontend', side: 'right', fraction: 2 })).toThrow('Invalid docking');
});
test('the response is a moving readable label rather than a packet dot', () => {
  const nodes: NodeId[] = ['frontend', 'languages'];
  const routed = routeFlows([flows.languageRequest, flows.languageResponse], nodes);
  const first = presentFlows(routed, 0.65, nodes).payload,
    second = presentFlows(routed, 0.8, nodes).payload;
  expect(first?.text).toBe('Python evaluator URL');
  expect(second?.text).toBe('Python evaluator URL');
  expect([first!.x, first!.y]).not.toEqual([second!.x, second!.y]);
});

test('bundle downloads are one-way and output begins at the evaluator', () => {
  const scene = scenes.find((scene) => scene.id === 'evaluator-url')!;
  const presentation = presentFlows(routeFlows(scene.flows, scene.nodes), 1, scene.nodes);
  expect(presentation.connections).toHaveLength(1);
  expect(presentation.connections[0].bidirectional).toBe(false);
  expect(presentation.connections[0].points.slice(0, 2)).toEqual(
    Object.values(dock(connections.bundle.to)),
  );
  const output = scenes.find((scene) => scene.id === 'output')!.flows;
  expect(output.map((flow) => flow.id)).toEqual(['evaluator-output', 'output', 'render-output']);
  expect(output[0].connection.from.node).toBe('evaluator');
});

test('port directions count toward bends, avoiding unnecessary elbows on downloads', () => {
  const points = routeConnection(connections.bundle, ['frontend', 'languages', 'bundle']);
  expect(points).toHaveLength(6);
});

test('idle channels remain full bidirectional links between operations', () => {
  const nodes = examples.rune.nodes;
  const channels = routeChannels(examples.rune.channels, nodes);
  const frame = presentFlows(routeFlows([flows.import], nodes), 1, nodes, channels);
  for (const channel of channels) {
    const visible = frame.connections.find(
      (connection) => connection.id === channel.connection.id,
    )!;
    expect(visible.bidirectional).toBe(true);
    expect(visible.active).toBe(false);
    expect(visible.points).toEqual(channel.points);
  }
  expect(presentFlows([], 1, nodes, channels).connections).toHaveLength(channels.length);
});

function pathsOverlap(first: number[], second: number[]): boolean {
  for (let i = 2; i < first.length; i += 2)
    for (let j = 2; j < second.length; j += 2) {
      const p = first.slice(i - 2, i + 2),
        q = second.slice(j - 2, j + 2);
      const horizontal = p[1] === p[3] && q[1] === q[3] && p[1] === q[1];
      const vertical = p[0] === p[2] && q[0] === q[2] && p[0] === q[0];
      const axis = horizontal ? 0 : 1;
      if (
        (horizontal || vertical) &&
        Math.min(Math.max(p[axis], p[axis + 2]), Math.max(q[axis], q[axis + 2])) -
          Math.max(Math.min(p[axis], p[axis + 2]), Math.min(q[axis], q[axis + 2])) >
          0.01
      )
        return true;
    }
  return false;
}
test('the connection overlap check rejects shared segments but allows crossings', () => {
  expect(pathsOverlap([0, 0, 100, 0], [40, 0, 140, 0])).toBe(true);
  expect(pathsOverlap([0, 0, 100, 0], [40, -10, 40, 10])).toBe(false);
});

test('path crossings get a gap rather than becoming apparent junctions', () => {
  expect(pathCrossings([0, 0, 100, 0], [40, -10, 40, 10])).toEqual([{ x: 40, y: 0 }]);
  expect(pathCrossings([0, 0, 100, 0], [40, 0, 140, 0])).toEqual([]);
});

test('moving labels stay visible while crossing idle channels', () => {
  const routed = [{ flow: flows.catalog, points: [500, 600, 500, 300] }];
  const channels = [{ connection: connections.core, points: [450, 450, 600, 450] }];
  const labels = [0.4, 0.5, 0.6].map(
    (progress) => presentFlows(routed, progress, [], channels).payload,
  );
  expect(labels.map((label) => label?.text)).toEqual(['rune', 'rune', 'rune']);
  expect(labels[0]!.y).toBeGreaterThan(labels[1]!.y);
  expect(labels[1]!.y).toBeGreaterThan(labels[2]!.y);
});

test('both visualization calls originate in the evaluator before channel output', () => {
  expect(flows.drawData.connection.from.node).toBe('evaluator');
  expect(flows.moduleCall.connection.from.node).toBe('evaluator');
  expect(flows.drawData.kind).toBe('call');
  expect(examples.data.flows.map((flow) => flow.id)).toEqual(['entry', 'draw-data', 'visual']);
  expect(examples.rune.flows.indexOf(flows.moduleCall)).toBeLessThan(
    examples.rune.flows.indexOf(flows.runeDisplay),
  );
});
