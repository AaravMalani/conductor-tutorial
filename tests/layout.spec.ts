import { test, expect } from '@playwright/test';
import { frames, contains, WORLD, visualizationContent } from '../src/tutorial/layout';
import { validateFrames } from '../src/tutorial/layoutValidation';

test('all boxes, labels, content and controls obey containment and non-overlap contracts', () => {
  expect(validateFrames(frames)).toEqual([]);
  expect(contains({ x: 0, y: 0, ...WORLD }, frames.bundle)).toBe(true);
});
test('layout validation rejects escaped children, sibling collisions and overflowing labels', () => {
  const escaped = structuredClone(frames);
  escaped.runnerBridge.x = escaped.runner.x - 10;
  expect(validateFrames(escaped)).toContain('runnerBridge: outside parent runner');
  const collision = structuredClone(frames);
  collision.runnerPlugin.y = collision.runnerBridge.y;
  expect(validateFrames(collision)).toContain('runnerBridge overlaps runnerPlugin');
  const label = structuredClone(frames);
  label.bundle.label = 'x'.repeat(100);
  expect(validateFrames(label)).toContain('bundle: label does not fit');
});

test('the pair drawing has reserved space separate from plugin text', () => {
  const collision = structuredClone(frames);
  collision.hostPlugin.textWidth = collision.hostPlugin.width - 28;
  expect(validateFrames(collision)).toContain('visualization: overlaps plugin text');
});

test('the visualization is centered vertically in its frame', () => {
  expect(visualizationContent.y + visualizationContent.height / 2).toBe(
    frames.hostPlugin.y + frames.hostPlugin.height / 2,
  );
});
