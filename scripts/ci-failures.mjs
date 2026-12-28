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
let previewed = false;
async function visit(suite) {
  for (const spec of suite.specs ?? [])
    for (const test of spec.tests ?? []) {
      if (test.status !== 'unexpected') continue;
      const result = test.results.at(-1);
      const message = (result.errors ?? [])
        .map((error) => error.message ?? error.value ?? '')
        .join('\n');
      console.log(`::error title=${escape(spec.title)}::${escape(message.slice(0, 5000))}`);
      if (process.env.GUI_DIAGNOSTICS === '1' && !previewed) {
        previewed = true;
        console.log(
          `::notice title=GUI attachment names::${escape(JSON.stringify(result.attachments?.map((item) => item.name)))}`,
        );
        for (const kind of ['actual']) {
          const attachment = result.attachments?.find(
            (item) => item.name.includes(`-${kind}`) && item.contentType === 'image/png',
          );
          if (!attachment?.path) continue;
          const image = await readFile(attachment.path);
          if (image.length < 45000) {
            const encoded = image.toString('base64');
            for (let offset = 0; offset < encoded.length; offset += 3000) {
              const index = String(offset / 3000).padStart(3, '0');
              console.log(
                `::notice title=GUI diagnostic ${kind} ${index}::${encoded.slice(offset, offset + 3000)}`,
              );
            }
          }
        }
      }
    }
  for (const child of suite.suites ?? []) await visit(child);
}
for (const suite of report.suites ?? []) await visit(suite);
