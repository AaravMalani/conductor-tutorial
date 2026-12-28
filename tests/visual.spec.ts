import { test, expect, type Page } from '@playwright/test';
import { mkdir } from 'node:fs/promises';
import { examples } from '../src/tutorial/examples';
import { routeFlows } from '../src/tutorial/flowPresentation';
import { phaseDuration } from '../src/tutorial/playback';
import { scenes } from '../src/tutorial/scenes';
import { frames, frontendContent, labelBounds, contentBounds } from '../src/tutorial/layout';

const output = 'test-results/visual-current';
async function openSlide(page: Page, id: string, dark: boolean) {
  await page.goto('/');
  await page.getByRole('button', { name: 'Information', exact: true }).click();
  await page.getByLabel('Go to slide').selectOption(id);
  await page.getByRole('button', { name: 'Close information' }).click();
  if (dark) await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await page.locator('.slide-caption').click();
}
async function capture(page: Page, name: string) {
  await mkdir(output, { recursive: true });
  await page.screenshot({ path: `${output}/${name}.png`, fullPage: true });
  await expect(page).toHaveScreenshot(`${name}.png`, { fullPage: true });
}
test.beforeEach(async ({ browser }) => {
  // The same npm-pinned executable is used locally and in CI. Do not refresh baselines on a different engine.
  expect(browser.version()).toBe('158.0.8127.0');
});
for (const dark of [false, true])
  for (const [index, scene] of scenes.entries()) {
    test(`desktop ${dark ? 'dark' : 'light'} ${scene.id}`, async ({ page }) => {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openSlide(page, scene.id, dark);
      if (scene.id !== 'intro')
        await expect(page.locator('.diagram-viewport')).toHaveAttribute(
          'data-animation-state',
          'complete',
        );
      await page.evaluate(
        () =>
          new Promise<void>((resolve) =>
            requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
          ),
      );
      await capture(
        page,
        `desktop-${dark ? 'dark' : 'light'}-${String(index + 1).padStart(2, '0')}-${scene.id}`,
      );
    });
  }
for (const dark of [false, true])
  for (const id of ['intro', 'language-request', 'module-display']) {
    test(`mobile ${dark ? 'dark' : 'light'} ${id}`, async ({ page }) => {
      await page.setViewportSize({ width: 390, height: 844 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await openSlide(page, id, dark);
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      );
      await capture(page, `mobile-${dark ? 'dark' : 'light'}-${id}`);
    });
  }
for (const frame of [
  { name: 'growing-request', time: 900, phase: 'language-request' },
  { name: 'returning-label', time: 3600, phase: 'language-response' },
]) {
  test(`animation ${frame.name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await page.goto('/');
    await page.getByRole('button', { name: 'Next slide' }).click();
    await expect(page.locator('.diagram-viewport')).toBeAttached();
    await page.clock.runFor(frame.time);
    await expect(page.locator('.diagram-viewport')).toHaveAttribute('data-phase', frame.phase);
    if (frame.phase === 'language-response')
      await expect(page.locator('.diagram-viewport')).toHaveAttribute(
        'data-payload',
        'Python evaluator URL',
      );
    await capture(page, `animation-${frame.name}`);
  });
}
test('the bundled font fits actual label and content bounds', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Next slide' }).click();
  await expect(page.locator('.diagram-viewport')).toBeAttached();
  const families = await page
    .locator('.conductor-tutorial, .slide-caption, .run-example')
    .evaluateAll((elements) => elements.map((element) => getComputedStyle(element).fontFamily));
  expect(families.every((family) => family.includes('IBM Plex Mono'))).toBe(true);
  const labels = Object.values(frames).flatMap((frame) => [
    { text: frame.label, bounds: labelBounds(frame), size: 14 },
    ...(frame.sub ? [{ text: frame.sub, bounds: contentBounds(frame), size: 12 }] : []),
  ]);
  for (const example of Object.values(examples)) {
    for (const text of example.code.split('\n'))
      labels.push({ text, bounds: frontendContent.code, size: 15 });
    expect(example.code.split('\n').length * 15 * 1.7).toBeLessThanOrEqual(
      frontendContent.code.height,
    );
    if (example.resultKind === 'visualization')
      labels.push({ text: example.result, bounds: contentBounds(frames.hostPlugin), size: 12 });
  }
  const failures = await page.evaluate((items) => {
    const context = document.createElement('canvas').getContext('2d')!;
    return items
      .filter((item) => {
        context.font = `${item.size}px "IBM Plex Mono"`;
        return (
          context.measureText(item.text).width > item.bounds.width || item.size > item.bounds.height
        );
      })
      .map((item) => item.text);
  }, labels);
  expect(failures).toEqual([]);
});

for (const frame of [
  { name: 'worker-entering', time: 500 },
  { name: 'worker-before-evaluator', time: 1100 },
  { name: 'worker-evaluator-entering', time: 1600 },
]) {
  test(`animation ${frame.name}`, async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 900 });
    await page.clock.install({ time: 0 });
    await page.clock.pauseAt(1000);
    await openSlide(page, 'runner', false);
    await page.clock.runFor(frame.time);
    await capture(page, `animation-${frame.name}`);
  });
}

test('animation module catalog uses a separate lane from idle channels', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await openSlide(page, 'module-resolve', false);
  await page.clock.runFor(2200);
  await expect(page.locator('.diagram-viewport')).toHaveAttribute('data-phase', 'catalog');
  await capture(page, 'animation-module-catalog');
});

test('animation rune downloads from a separate bundle resource', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await openSlide(page, 'module-load', false);
  const scene = scenes.find((scene) => scene.id === 'module-load')!;
  const routed = routeFlows(scene.flows, scene.nodes);
  await page.clock.runFor(
    Math.round(phaseDuration(routed[0].points) + phaseDuration(routed[1].points) / 2),
  );
  await expect(page.locator('.diagram-viewport')).toHaveAttribute('data-phase', 'module-bundle');
  await capture(page, 'animation-module-download');
});

async function captureFlowMoment(
  page: Page,
  sceneId: string,
  flowId: string,
  fraction: number,
  name: string,
  expectedPayload?: string,
) {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await openSlide(page, sceneId, false);
  const scene = scenes.find((scene) => scene.id === sceneId)!;
  const routed = routeFlows(scene.flows, scene.nodes);
  const index = routed.findIndex((item) => item.flow.id === flowId);
  const start = routed
    .slice(0, index)
    .reduce((total, item) => total + phaseDuration(item.points), 0);
  const travel = phaseDuration(routed[index].points) - 400;
  await page.clock.runFor(Math.round(start + 200 + travel * fraction));
  await expect(page.locator('.diagram-viewport')).toHaveAttribute('data-phase', flowId);
  if (expectedPayload)
    await expect(page.locator('.diagram-viewport')).toHaveAttribute(
      'data-payload',
      expectedPayload,
    );
  await capture(page, name);
}
for (const call of [
  {
    scene: 'plugin-channel',
    flow: 'draw-data',
    fraction: 0.2,
    name: 'draw-data-call',
    payload: 'draw_data(...)',
  },
  {
    scene: 'module-call',
    flow: 'module-call',
    fraction: 0.5,
    name: 'show-heart-call',
    payload: 'show(heart)',
  },
]) {
  test(`animation evaluator ${call.name}`, async ({ page }) => {
    await captureFlowMoment(
      page,
      call.scene,
      call.flow,
      call.fraction,
      `animation-${call.name}`,
      call.payload,
    );
    await expect(page.locator('.diagram-viewport')).toHaveAttribute(
      'data-active-components',
      /^evaluator,/,
    );
  });
}

test('animation payload remains visible over a crossing channel', async ({ page }) => {
  await page.setViewportSize({ width: 1280, height: 900 });
  await page.clock.install({ time: 0 });
  await page.clock.pauseAt(1000);
  await openSlide(page, 'module-resolve', false);
  await page.clock.runFor(2800);
  await expect(page.locator('.diagram-viewport')).toHaveAttribute('data-payload', 'rune');
  await capture(page, 'animation-crossing-label');
});
for (const moment of [
  { scene: 'module-load', flow: 'module-fetch', node: 'moduleBundle', name: 'rune-bundle' },
  { scene: 'module-display', flow: 'tab-register', node: 'runeTab', name: 'rune-tab' },
]) {
  for (const after of [false, true]) {
    test(`animation ${moment.name} ${after ? 'arrived' : 'approaching'}`, async ({ page }) => {
      await captureFlowMoment(
        page,
        moment.scene,
        moment.flow,
        after ? 1.05 : 0.95,
        `animation-${moment.name}-${after ? 'arrived' : 'approaching'}`,
      );
      const visible = new RegExp(`(^|,)${moment.node}(,|$)`);
      if (after)
        await expect(page.locator('.diagram-viewport')).toHaveAttribute(
          'data-visible-nodes',
          visible,
        );
      else
        await expect(page.locator('.diagram-viewport')).not.toHaveAttribute(
          'data-visible-nodes',
          visible,
        );
    });
  }
}
