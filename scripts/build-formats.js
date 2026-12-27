// Turns specs/*.json into src/formats.js, so the library needs no file access
// and also works in a browser. Fails with a clear message if a spec is wrong.
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { checkSpec } from './check-spec.js';

const specsDir = new URL('../specs/', import.meta.url);
const outFile = new URL('../src/formats.js', import.meta.url);

const formats = [];
const problems = [];

for (const file of readdirSync(specsDir).filter((f) => f.endsWith('.json')).sort()) {
  let spec;
  try {
    spec = JSON.parse(readFileSync(new URL(file, specsDir), 'utf8'));
  } catch (error) {
    problems.push(`specs/${file}: not valid JSON (${error.message})`);
    continue;
  }
  for (const problem of checkSpec(spec, file)) problems.push(`specs/${file}: ${problem}`);
  formats.push(spec);
}

if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}

writeFileSync(
  outFile,
  '// Generated from specs/*.json by "npm run build". Do not edit by hand.\n' +
    `export const formats = ${JSON.stringify(formats, null, 2)};\n`,
);
console.log(`Built ${formats.length} formats.`);
