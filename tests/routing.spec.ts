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
} from '../src/tutorial/flowPresentation';
import type { NodeId } from '../src/tutorial/model';

for (const scenario of [
  ...scenes.map((scene) => ({ name: scene.id, nodes: scene.nodes, flows: scene.flows })),
  ...Object.entries(examples).map(([name, example]) => ({
    name: `Run ${name}`,
    nodes: example.nodes,
    flows: example.flows,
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
    const presentation = presentFlows(routed, 1, scenario.nodes);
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
