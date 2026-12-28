import { readFile } from 'node:fs/promises';
import { stripVTControlCharacters } from 'node:util';
const escape = (value) =>
  stripVTControlCharacters(value)
    .replaceAll('%', '%25')
    .replaceAll('\r', '%0D')
    .replaceAll('\n', '%0A');
let report;
try {
  report = JSON.parse(await readFile('test-results/results.json', 'utf8'));
} catch (error) {
  if (error.code === 'ENOENT') process.exit(0);
  throw error;
}
function visit(suite) {
  for (const spec of suite.specs ?? [])
    for (const test of spec.tests ?? []) {
      if (test.status !== 'unexpected') continue;
      const result = test.results.at(-1);
      const message = (result.errors ?? [])
        .map((error) => error.message ?? error.value ?? '')
        .join('\n');
      console.log(`::error title=${escape(spec.title)}::${escape(message.slice(0, 5000))}`);
    }
  for (const child of suite.suites ?? []) visit(child);
}
for (const suite of report.suites ?? []) visit(suite);
