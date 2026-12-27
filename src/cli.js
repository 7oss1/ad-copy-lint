#!/usr/bin/env node
import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { formats, getFormat, lintAds } from './index.js';
import { decode, readAds } from './read-ads.js';

const HELP = `Check ad copy against platform text limits.

Usage
  ad-copy-lint <file...> [options]     Use - to read from standard input

Options
  --format <id>   Format for ads that do not name one
  --strict        Fail on warnings too
  --json          Print the result as JSON
  --list          Show the formats, their limits and sources
  --version       Show the version
  --help          Show this help

Exit codes
  0  nothing to fix     1  issues found     2  could not run`;

function fail(message) {
  console.error(`ad-copy-lint: ${message}`);
  process.exitCode = 2;
}

function list() {
  for (const format of formats) {
    console.log(`${format.id}  (${format.platform}, ${format.name})`);
    for (const [field, spec] of Object.entries(format.fields)) {
      const parts = [];
      if (spec.maxLength) parts.push(`max ${spec.maxLength} characters`);
      if (spec.recommendedLength) parts.push(`recommended ${spec.recommendedLength}`);
      if (spec.max) parts.push(`${spec.min} to ${spec.max} allowed`);
      console.log(`  ${field}: ${parts.join(', ')}`);
    }
    for (const source of format.sources) {
      const note = source.status === 'verified' ? 'checked' : 'needs confirmation, seen';
      console.log(`  ${source.url} (${note} ${source.checkedOn})`);
    }
    console.log('');
  }
}

function print(results, totals) {
  for (const { file, ad, issues } of results) {
    if (issues.length === 0) continue;
    console.log(`${file}: ${ad.name} (${ad.format})`);
    for (const issue of issues) {
      const where = issue.index === undefined ? (issue.field ?? '') : `${issue.field} ${issue.index + 1}`;
      const size = issue.length === undefined ? '' : ` [${issue.length}/${issue.limit}]`;
      console.log(`  ${issue.level.padEnd(7)}  ${where}: ${issue.message}${size}`);
      if (issue.text) console.log(`           ${JSON.stringify(issue.text)}`);
    }
    console.log('');
  }
  console.log(`Ads: ${totals.ads}, errors: ${totals.errors}, warnings: ${totals.warnings}`);
}

function main() {
  let args;
  try {
    args = parseArgs({
      allowPositionals: true,
      options: {
        format: { type: 'string' },
        strict: { type: 'boolean', default: false },
        json: { type: 'boolean', default: false },
        list: { type: 'boolean', default: false },
        version: { type: 'boolean', default: false },
        help: { type: 'boolean', default: false },
      },
    });
  } catch (error) {
    return fail(error.message);
  }
  const { values: options, positionals: files } = args;

  if (options.help) return console.log(HELP);
  if (options.version) {
    return console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  }
  if (options.list) return list();
  if (files.length === 0) return fail('no file given. Try --help');
  if (options.format && !getFormat(options.format)) {
    return fail(`unknown format "${options.format}". Use --list to see them`);
  }

  const results = [];
  for (const file of files) {
    try {
      const ads = readAds(decode(readFileSync(file === '-' ? 0 : file)), options.format);
      for (const result of lintAds(ads)) results.push({ file, ...result });
    } catch (error) {
      return fail(`${file}: ${error.message}`);
    }
  }

  const all = results.flatMap((result) => result.issues);
  const totals = {
    ads: results.length,
    errors: all.filter((issue) => issue.level === 'error').length,
    warnings: all.filter((issue) => issue.level === 'warning').length,
  };
  if (options.json) console.log(JSON.stringify({ totals, results }, null, 2));
  else print(results, totals);
  if (totals.errors > 0 || (options.strict && totals.warnings > 0)) process.exitCode = 1;
}

main();
