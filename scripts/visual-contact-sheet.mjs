import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { chromium as playwright } from '@playwright/test';
import { browserOptions } from './browser-runtime.mjs';
const input = 'test-results/visual-current';
const output = 'test-results/visual-review';
let files;
try {
  files = (await readdir(input)).filter((file) => file.endsWith('.png')).sort();
} catch (error) {
  if (error.code === 'ENOENT') {
    console.log('No visual captures available.');
    process.exit(0);
  }
  throw error;
}
await mkdir(output, { recursive: true });
const browser = await playwright.launch(browserOptions);
try {
  for (const group of ['desktop-light', 'desktop-dark', 'mobile', 'animation']) {
    const selected = files.filter((file) => file.startsWith(group));
    if (!selected.length) continue;
    const cards = await Promise.all(
      selected.map(
        async (file) =>
          `<figure><figcaption>${file.replace('.png', '')}</figcaption><img src="data:image/png;base64,${(await readFile(`${input}/${file}`)).toString('base64')}"/></figure>`,
      ),
    );
    const html = `<!doctype html><html><head><meta charset="utf-8"><title>${group} visual review</title><style>body{margin:20px;background:#eee;color:#222;font:12px monospace}h1{font-size:18px}main{display:grid;grid-template-columns:repeat(${group === 'mobile' ? 4 : 3},1fr);gap:16px}figure{margin:0;background:white;border:1px solid #aaa}figcaption{padding:9px;overflow-wrap:anywhere}img{display:block;width:100%;height:auto}</style></head><body><h1>${group} · rendered captures</h1><main>${cards.join('')}</main></body></html>`;
    await writeFile(`${output}/${group}.html`, html);
    const page = await browser.newPage({
      viewport: { width: 1440, height: 900 },
      deviceScaleFactor: 1,
    });
    await page.setContent(html);
    await page
      .locator('img')
      .evaluateAll((images) => Promise.all(images.map((image) => image.decode())));
    await page.screenshot({ path: `${output}/${group}.png`, fullPage: true });
    await page.close();
  }
} finally {
  await browser.close();
}
console.log(`Visual contact sheets saved in ${output}`);
