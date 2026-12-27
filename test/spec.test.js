import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { test } from 'node:test';
import { checkSpec } from '../scripts/check-spec.js';
import { formats } from '../src/index.js';

const specsDir = new URL('../specs/', import.meta.url);
const files = readdirSync(specsDir).filter((file) => file.endsWith('.json')).sort();
const load = (file) => JSON.parse(readFileSync(new URL(file, specsDir), 'utf8'));

test('the built formats match the spec files', () => {
  assert.deepEqual(formats, files.map(load));
});

test('a broken spec is explained', () => {
  const spec = load('google-rsa.json');
  spec.fields.headlines.maxLenght = 30;
  delete spec.fields.headlines.maxLength;
  spec.sources[0].checkedOn = 'today';
  const problems = checkSpec(spec, 'google-rsa.json');
  assert.ok(problems.some((p) => p.includes('unknown key "maxLenght"')));
  assert.ok(problems.some((p) => p.includes('set maxLength, recommendedLength or both')));
  assert.ok(problems.some((p) => p.includes('checkedOn must look like')));
});

test('the file name must match the id', () => {
  assert.ok(checkSpec(load('google-rsa.json'), 'google.json').some((p) => p.includes('must be named')));
});
