import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, test } from 'node:test';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('../src/cli.js', import.meta.url));
const folder = mkdtempSync(join(tmpdir(), 'ad-copy-lint-'));
after(() => rmSync(folder, { recursive: true }));

function run(args, input) {
  const result = spawnSync(process.execPath, [cli, ...args], { encoding: 'utf8', input });
  return { code: result.status, out: result.stdout, err: result.stderr };
}
function file(name, content) {
  const path = join(folder, name);
  writeFileSync(path, content);
  return path;
}

const HEADER = 'Name,Headline 1,Headline 2,Headline 3,Description 1,Description 2';
const GOOD = 'Good,One,Two,Three,"First, with a comma","Second ""quoted"""';
const LONG = `Long,${'a'.repeat(31)},Two,Three,First,Second`;

test('passes a correct CSV', () => {
  const result = run([file('good.csv', `${HEADER}\r\n${GOOD}\r\n`), '--format', 'google-rsa']);
  assert.equal(result.code, 0, result.err);
  assert.match(result.out, /Ads: 1, errors: 0, warnings: 0/);
});

test('fails when a text is too long', () => {
  const result = run([file('long.csv', `${HEADER}\n${GOOD}\n${LONG}`), '--format', 'google-rsa']);
  assert.equal(result.code, 1);
  assert.match(result.out, /Long \(google-rsa\)/);
  assert.match(result.out, /headlines 1: 1 over the limit of 30 \[31\/30\]/);
});

test('reads a UTF-16 tab-separated export and skips rows without ad text', () => {
  const table = [
    'Campaign\tAd type\tHeadline 1\tHeadline 1 position\tHeadline 2\tHeadline 3\tDescription 1\tDescription 2',
    'Bags\t\t\t\t\t\t\t',
    'Bags\tResponsive search ad\tشنط جلد يدوي\t1\tتوصيل لحد البيت\tاطلب أونلاين\tكل شنطة معمولة بالإيد.\tالاسترجاع خلال ١٤ يوم.',
  ].join('\r\n');
  const bytes = Buffer.concat([Buffer.from([0xff, 0xfe]), Buffer.from(table, 'utf16le')]);
  const result = run([file('editor.csv', bytes), '--format', 'google-rsa']);
  assert.equal(result.code, 0, result.out + result.err);
  assert.match(result.out, /Ads: 1,/);
});

test('reads semicolon tables, line breaks inside quotes and a format column', () => {
  const table = 'format;caption;account name\ntiktok-in-feed;"Line one\nLine two";Example';
  const result = run([file('semi.csv', table)]);
  assert.equal(result.code, 0, result.out + result.err);
});

test('reads JSON from standard input and prints JSON', () => {
  const ad = { format: 'meta-feed-image', headline: 'a'.repeat(28) };
  const result = run(['-', '--json'], JSON.stringify(ad));
  assert.equal(result.code, 0);
  assert.deepEqual(JSON.parse(result.out).totals, { ads: 1, errors: 0, warnings: 1 });
});

test('--strict fails on warnings', () => {
  const ad = { format: 'meta-feed-image', headline: 'a'.repeat(28) };
  assert.equal(run(['-', '--strict'], JSON.stringify(ad)).code, 1);
});

test('problems with the input end with code 2 and a clear message', () => {
  const cases = [
    [[], /no file given/],
    [['missing.csv'], /missing\.csv/],
    [[file('empty.csv', ''), '--format', 'google-rsa'], /the file is empty/],
    [[file('windows.csv', Buffer.from([0xd4, 0xe4, 0xd8, 0x2c, 0xc7])), '--format', 'google-rsa'], /CSV UTF-8/],
    [[file('bad.json', '{'), '--format', 'google-rsa'], /not valid JSON/],
    [[file('noformat.csv', `${HEADER}\n${GOOD}`)], /row 2 has no format/],
    [[file('other.csv', 'a,b\n1,2'), '--format', 'google-rsa'], /found no ad text/],
    [[file('open.csv', `${HEADER}\nX,"One`), '--format', 'google-rsa'], /never closed/],
    [['x.csv', '--format', 'nope'], /unknown format "nope"/],
    [['--nope'], /nope/],
  ];
  for (const [args, message] of cases) {
    const result = run(args);
    assert.equal(result.code, 2, args.join(' '));
    assert.match(result.err, message);
  }
});

test('--list shows limits and sources', () => {
  const result = run(['--list']);
  assert.equal(result.code, 0);
  assert.match(result.out, /google-rsa/);
  assert.match(result.out, /https:\/\/support\.google\.com/);
});
