import { expect, test } from '@playwright/test';
import { animationDuration, animationFrame, phaseDuration } from '../src/tutorial/playback';
import { routeFlows } from '../src/tutorial/flowPresentation';
import { scenes } from '../src/tutorial/scenes';

test('travel time follows distance with a short minimum for readable local calls', () => {
  expect(phaseDuration([0, 0, 24, 0])).toBe(1200);
  expect(phaseDuration([0, 0, 480, 0]) - phaseDuration([0, 0, 240, 0])).toBe(1000);
  const scene = scenes.find((scene) => scene.id === 'language-request')!;
  const routed = routeFlows(scene.flows, scene.nodes);
  expect(animationDuration(routed)).toBeGreaterThan(3500);
  expect(animationDuration(routed)).toBeLessThan(6500);
  expect(animationFrame(routed, 0).index).toBe(0);
  expect(animationFrame(routed, 0.75).index).toBe(1);
  expect(animationFrame(routed, 1).local).toBe(1);
  expect(animationDuration([])).toBe(0);
});
