import { test, expect } from '@playwright/test';

test('all scenes can be visited and replayed without losing deterministic content', async ({
  page,
}) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText('Inside Conductor.');
  await expect(page.getByRole('button', { name: 'Previous step' })).toBeDisabled();
  for (let index = 1; index <= 18; index++) {
    await expect(page.locator('.step-count')).toHaveText(`${String(index).padStart(2, '0')} / 18`);
    const title = await page.getByRole('heading', { level: 2 }).textContent();
    await page.getByRole('button', { name: 'Replay step' }).click();
    await expect(page.getByRole('heading', { level: 2 })).toHaveText(title!);
    if (index < 18) await page.getByRole('button', { name: 'Next', exact: true }).click();
  }
  await page.getByRole('button', { name: 'Previous step' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('A module can open a display.');
  expect(errors).toEqual([]);
});

test('keyboard navigation, chapter jump, themes, and fixed example work', async ({ page }) => {
  await page.goto('/');
  await page.locator('#tour-content').focus();
  await page.keyboard.press('ArrowRight');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Find the right evaluator.');
  await page.keyboard.press('ArrowLeft');
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('It starts with a frontend.');
  await page.getByRole('button', { name: /Load a module/ }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('An import asks for a module.');
  await page.getByRole('button', { name: 'Switch to dark theme' }).click();
  await expect(page.locator('.conductor-tutorial')).toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Switch to light theme' }).click();
  await expect(page.locator('.conductor-tutorial')).not.toHaveClass(/dark/);
  await page.getByRole('button', { name: 'Run example' }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Run starts with a filename.');
  await expect(page.getByRole('button', { name: 'Pause tour' })).toBeVisible();
  await page.getByRole('button', { name: 'Pause tour' }).click();
  await expect(page.locator('textarea,input,[contenteditable="true"]')).toHaveCount(0);
});

test('playback advances at the selected speed, pauses, and stops at the end', async ({ page }) => {
  await page.clock.install();
  await page.goto('/');
  await page.getByLabel('Playback speed').selectOption('2');
  await page.getByRole('button', { name: 'Play tour' }).click();
  await page.clock.fastForward(3501);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Find the right evaluator.');
  await page.getByRole('button', { name: 'Pause tour' }).click();
  await page.clock.fastForward(20000);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Find the right evaluator.');
  await page.getByRole('button', { name: /Step 17:/ }).click();
  await page.getByRole('button', { name: 'Play tour' }).click();
  await page.clock.fastForward(3501);
  await expect(page.getByRole('heading', { level: 2 })).toHaveText(
    'One interface. Independent pieces.',
  );
  await page.clock.fastForward(3501);
  await expect(page.getByRole('button', { name: 'Play tour' })).toBeVisible();
});

test('reduced motion and narrow screens retain readable controls without page overflow', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/');
  await expect(page.getByRole('button', { name: 'Reduced motion' })).toHaveAttribute(
    'aria-pressed',
    'true',
  );
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  await page.getByRole('button', { name: 'Next', exact: true }).click();
  await expect(page.getByRole('heading', { level: 2 })).toHaveText('Find the right evaluator.');
  await expect(page.locator('.architecture .packet')).toHaveCSS('display', 'none');
});
