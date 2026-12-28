import { test, expect } from '@playwright/test';
import { scenes } from '../src/tutorial/scenes';
import { examples } from '../src/tutorial/examples';
import { routeFlows } from '../src/tutorial/flowPresentation';
import { animationDuration, phaseDuration } from '../src/tutorial/playback';
import { visibleNodes } from '../src/tutorial/nodeVisibility';

for (const scenario of [
  ...scenes.filter((scene) => ['module-load', 'module-display'].includes(scene.id)),
  { ...examples.rune, id: 'Run rune' },
]) {
  test(`nodes appear exactly on arrow arrival and reset on replay: ${scenario.id}`, () => {
    const routed = routeFlows(scenario.flows, scenario.nodes);
    const duration = animationDuration(routed);
    let start = 0;
    for (const { flow, points } of routed) {
      const phase = phaseDuration(points);
      const arrival = start + phase - 200;
      for (const node of flow.arrivals ?? []) {
        const destination =
          flow.direction === 'reverse' ? flow.connection.from.node : flow.connection.to.node;
        expect(node).toBe(destination);
        expect(visibleNodes(scenario.nodes, routed, (arrival - 1) / duration)).not.toContain(node);
        expect(visibleNodes(scenario.nodes, routed, (arrival + 1) / duration)).toContain(node);
        expect(visibleNodes(scenario.nodes, routed, 0)).not.toContain(node);
      }
      start += phase;
    }
    expect(visibleNodes(scenario.nodes, routed, 1)).toEqual(scenario.nodes);
  });
}
