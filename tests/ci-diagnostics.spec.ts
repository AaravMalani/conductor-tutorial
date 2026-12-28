import { test, expect } from '@playwright/test';
import { mkdtemp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

test('diagnostic previews survive capped annotation transports without losing image bytes', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'conductor-ci-diagnostic-'));
  try {
    const path = resolve('tests/visual-baselines/desktop-light-02-language-request.png');
    await mkdir(join(directory, 'test-results'));
    await writeFile(
      join(directory, 'test-results/results.json'),
      JSON.stringify({
        suites: [
          {
            specs: [
              {
                title: 'Diagnostic fixture',
                tests: [
                  {
                    status: 'unexpected',
                    results: [
                      {
                        errors: [{ message: 'Failed\nassertion' }],
                        attachments: [
                          { name: 'fixture-actual.png', contentType: 'image/png', path },
                        ],
                      },
                    ],
                  },
                ],
              },
            ],
          },
        ],
      }),
    );
    const output = execFileSync(process.execPath, [resolve('scripts/ci-failures.mjs')], {
      cwd: directory,
      env: { ...process.env, GUI_DIAGNOSTICS: '1' },
      encoding: 'utf8',
    });
    expect(output).toContain('Failed%0Aassertion');
    const chunks = output
      .split('\n')
      .filter((line) => line.startsWith('::notice title=GUI diagnostic actual '))
      .map((line) => line.split('::').at(-1)!);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((chunk) => chunk.length <= 3000)).toBe(true);
    expect(Buffer.from(chunks.join(''), 'base64').equals(await readFile(path))).toBe(true);
  } finally {
    await rm(directory, { recursive: true, force: true });
  }
});
