import { test, expect } from '@playwright/test';
import { scenes } from '../src/tutorial/scenes';
import { routeFlows } from '../src/tutorial/flowPresentation';
import { animationDuration, phaseDuration } from '../src/tutorial/playback';

test('the introduction stays still until Next', async ({ page }) => {
  await page.goto('/');
  await expect(
    page.getByRole('heading', { name: 'Follow a program through Conductor' }),
  ).toBeVisible();
  await expect(page.locator('canvas')).toHaveCount(0);
  await expect(page.getByRole('button', { name: 'Replay slide' })).toBeDisabled();
  await expect(page.locator('.slide-number')).toHaveText('1 / 18');
});

test('the second slide requests metadata at a readable pace, completes once, and replays', async ({
  page,
}) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByRole('button', { name: 'Next slide' }).click();
  const canvas = page.locator('.diagram-viewport');
  await expect(canvas).toHaveAttribute('data-phase', 'language-request');
  await page.clock.runFor(1000);
  await expect(canvas).toHaveAttribute('data-phase', 'language-request');
  await page.clock.runFor(2600);
  await expect(canvas).toHaveAttribute('data-phase', 'language-response');
  await page.clock.runFor(5000);
  await expect(canvas).toHaveAttribute('data-animation-state', 'complete');
  await page.clock.runFor(5000);
  await expect(page.locator('.slide-number')).toHaveText('2 / 18');
  await page.getByRole('button', { name: 'Replay slide' }).click();
  await expect(canvas).toHaveAttribute('data-phase', 'language-request');
});

test('all slides navigate without errors and keep controls at the top', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Previous slide' })).toBeDisabled();
  for (let index = 1; index <= 18; index++) {
    await expect(page.locator('.slide-number')).toHaveText(`${index} / 18`);
    if (index > 1)
      await expect(page.getByRole('region', { name: /^Architecture canvas/ })).toHaveAttribute(
        'data-animation-state',
        'complete',
      );
    if (index < 18) await page.getByRole('button', { name: 'Next slide' }).click();
  }
  await expect(page.getByRole('button', { name: 'Next slide' })).toBeDisabled();
  await page.getByRole('button', { name: 'Previous slide' }).click();
  await expect(page.locator('.slide-number')).toHaveText('17 / 18');
  const nav = await page.getByRole('navigation', { name: 'Slide navigation' }).boundingBox();
  const canvas = await page.locator('.diagram-viewport').boundingBox();
  expect(nav!.y + nav!.height).toBeLessThan(canvas!.y);
  await expect(page.getByRole('button', { name: /Play tour|Pause tour/ })).toHaveCount(0);
  expect(errors).toEqual([]);
});

test('Run preserves each current example and never changes slides', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Next slide' }).click();
  const examples = [
    { id: 'entry', code: 'print(1 + 2)', output: '3', phase: 'render-output' },
    { id: 'plugin-channel', code: 'draw_data(pair(1, 2))', output: 'pair(1, 2)', phase: 'visual' },
    {
      id: 'module-import',
      code: 'from rune import heart, show\nshow(heart)',
      output: 'rune: heart',
      phase: 'rune-display',
    },
  ];
  for (const example of examples) {
    await page.getByRole('button', { name: 'Information', exact: true }).click();
    await page.getByLabel('Go to slide').selectOption(example.id);
    await page.getByRole('button', { name: 'Close information' }).click();
    const before = await page.locator('.slide-number').textContent();
    await expect(page.locator('pre')).toHaveText(example.code);
    await page.getByRole('button', { name: 'Run current example' }).click();
    await expect(page.locator('pre')).toHaveText(example.code);
    await expect(page.locator('.slide-number')).toHaveText(before!);
    await expect(page.getByRole('region', { name: /^Architecture canvas/ })).toHaveAttribute(
      'data-phase',
      example.phase,
    );
    await expect(
      page.getByText(`${example.id === 'entry' ? 'Output' : 'Visualization'}: ${example.output}`, {
        exact: true,
      }),
    ).toBeAttached();
  }
});

test('canvas keys pan rather than changing slides; zoom and reset restore the viewport', async ({
  page,
}) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Next slide' }).click();
  const canvas = page.getByRole('region', { name: /^Architecture canvas/ });
  const originalX = await canvas.getAttribute('data-pan-x');
  const originalScale = await canvas.getAttribute('data-scale');
  await canvas.focus();
  await page.keyboard.press('ArrowRight');
  await expect(canvas).not.toHaveAttribute('data-pan-x', originalX!);
  await expect(page.locator('.slide-number')).toHaveText('2 / 18');
  await page.keyboard.press('+');
  await expect(canvas).not.toHaveAttribute('data-scale', originalScale!);
  await page.keyboard.press('Home');
  await expect(canvas).toHaveAttribute('data-pan-x', originalX!);
  await expect(canvas).toHaveAttribute('data-scale', originalScale!);
  await page.getByRole('button', { name: 'Zoom in' }).click();
  await expect(canvas).not.toHaveAttribute('data-scale', originalScale!);
  await page.getByRole('button', { name: 'Reset view' }).click();
  await expect(canvas).toHaveAttribute('data-scale', originalScale!);
  const box = (await canvas.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2);
  await page.mouse.wheel(0, -100);
  await expect(canvas).not.toHaveAttribute('data-scale', originalScale!);
});

test('themes are pure black or white and reduced motion skips to the final state', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(page.locator('.conductor-tutorial')).toHaveCSS(
    'background-color',
    'rgb(255, 255, 255)',
  );
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('.conductor-tutorial')).toHaveCSS('background-color', 'rgb(0, 0, 0)');
  await page.getByRole('button', { name: 'Information', exact: true }).click();
  await expect(page.getByLabel('Reduced motion')).toBeChecked();
  await page.getByRole('button', { name: 'Close information' }).click();
  await page.getByRole('button', { name: 'Replay slide' }).click();
  await expect(page.locator('.diagram-viewport')).toHaveAttribute(
    'data-animation-state',
    'complete',
  );
  await page.getByRole('button', { name: 'Information', exact: true }).click();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: 'Information', exact: true })).toBeFocused();
});

test.describe('touch canvas', () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });
  test('mobile controls fit and pinch gestures zoom without changing slides', async ({ page }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Next slide' }).click();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
    const canvas = page.locator('.diagram-viewport');
    const originalScale = Number(await canvas.getAttribute('data-scale'));
    const box = (await canvas.boundingBox())!;
    const x = box.x + box.width / 2;
    const y = box.y + box.height / 2;
    const session = await page.context().newCDPSession(page);
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchStart',
      touchPoints: [
        { x: x - 25, y, id: 0 },
        { x: x + 25, y, id: 1 },
      ],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { x: x - 30, y, id: 0 },
        { x: x + 30, y, id: 1 },
      ],
    });
    await session.send('Input.dispatchTouchEvent', {
      type: 'touchMove',
      touchPoints: [
        { x: x - 60, y, id: 0 },
        { x: x + 60, y, id: 1 },
      ],
    });
    await session.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    await expect
      .poll(async () => Number(await canvas.getAttribute('data-scale')))
      .toBeGreaterThan(originalScale);
    await expect(page.locator('.slide-number')).toHaveText('2 / 18');
    await page.getByRole('button', { name: 'Reset view' }).click();
    await expect
      .poll(async () => Number(await canvas.getAttribute('data-scale')))
      .toBe(originalScale);
  });
});

test('the Worker enters before its evaluator, and replay resets the entrance', async ({ page }) => {
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await page.goto('/');
  await page.getByRole('button', { name: 'Information', exact: true }).click();
  await page.getByLabel('Go to slide').selectOption('runner');
  await page.getByRole('button', { name: 'Close information' }).click();
  const canvas = page.locator('.diagram-viewport');
  await expect(canvas).toHaveAttribute('data-evaluator-opacity', '0.00');
  await page.clock.runFor(1100);
  await expect(canvas).toHaveAttribute('data-worker-opacity', '1.00');
  await expect(canvas).toHaveAttribute('data-evaluator-opacity', '0.00');
  await page.clock.runFor(900);
  await expect(canvas).toHaveAttribute('data-evaluator-opacity', '1.00');
  await expect(canvas).toHaveAttribute('data-phase', 'initialise');
  await page.getByRole('button', { name: 'Replay slide' }).click();
  await expect(canvas).toHaveAttribute('data-evaluator-opacity', '0.00');
});

test('loaded plugins and bidirectional channels stay visible and become idle', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Information', exact: true }).click();
  await page.getByLabel('Go to slide').selectOption('module-import');
  await page.getByRole('button', { name: 'Close information' }).click();
  const canvas = page.locator('.diagram-viewport');
  await expect(canvas).toContainText('Data visualizer, Data visualizer adapter');
  await expect(canvas).toHaveAttribute('data-live-channels', 'core,visual,module-lookup');
  await expect(canvas).toHaveAttribute('data-active-components', '');
  await expect(canvas).toHaveAttribute('data-active-connection', '');
});

for (const scenario of [
  { id: 'module-load', resource: 'moduleBundle', loaded: 'module', request: 'module-fetch' },
  { id: 'module-display', resource: 'tabBundle', loaded: 'runeTab', request: 'tab-request' },
]) {
  test(`Rune resources and components appear on arrival and replay resets them: ${scenario.id}`, async ({
    page,
  }) => {
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('/');
    await page.getByRole('button', { name: 'Information', exact: true }).click();
    await page.getByLabel('Go to slide').selectOption(scenario.id);
    await page.getByRole('button', { name: 'Close information' }).click();
    const canvas = page.locator('.diagram-viewport');
    const resource = new RegExp(`(^|,)${scenario.resource}(,|$)`);
    const loaded = new RegExp(`(^|,)${scenario.loaded}(,|$)`);
    await expect(canvas).not.toHaveAttribute('data-visible-nodes', resource);
    await expect(canvas).not.toHaveAttribute('data-visible-nodes', loaded);
    const scene = scenes.find((scene) => scene.id === scenario.id)!;
    const routed = routeFlows(scene.flows, scene.nodes);
    const request = routed.findIndex((item) => item.flow.id === scenario.request);
    const arrival =
      routed.slice(0, request + 1).reduce((total, item) => total + phaseDuration(item.points), 0) -
      200;
    await page.clock.runFor(Math.round(arrival - 60));
    await expect(canvas).not.toHaveAttribute('data-visible-nodes', resource);
    await page.clock.runFor(120);
    await expect(canvas).toHaveAttribute('data-visible-nodes', resource);
    await expect(canvas).not.toHaveAttribute('data-visible-nodes', loaded);
    await page.clock.runFor(Math.ceil(animationDuration(routed)));
    await expect(canvas).toHaveAttribute('data-visible-nodes', loaded);
    await page.getByRole('button', { name: 'Replay slide' }).click();
    await expect(canvas).not.toHaveAttribute('data-visible-nodes', resource);
    await expect(canvas).not.toHaveAttribute('data-visible-nodes', loaded);
  });
}
