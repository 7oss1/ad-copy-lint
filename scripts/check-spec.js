const RULES = ['duplicate', 'phone-number', 'repeated-punctuation'];
const DOUBLE_WIDTH = ['cjk', 'emoji'];
const STATUSES = ['verified', 'needs-confirmation'];
const TOP_KEYS = ['id', 'platform', 'name', 'doubleWidth', 'dynamicText', 'ignoreOuterSpaces', 'fields', 'rules', 'sources'];
const FIELD_KEYS = [
  'column', 'min', 'max', 'maxLength', 'recommendedLength', 'atLeastOneWithin', 'forbidden', 'unsupported',
  'noEmoji',
];

const isCount = (value) => Number.isInteger(value) && value >= 0;
const isText = (value) => typeof value === 'string' && value.trim() !== '';
const isCharList = (value) => Array.isArray(value) && value.every((c) => typeof c === 'string' && c !== '');

/** Returns a list of problems. An empty list means the spec is fine. */
export function checkSpec(spec, fileName) {
  const problems = [];
  const need = (ok, message) => {
    if (!ok) problems.push(message);
  };

  for (const key of Object.keys(spec)) need(TOP_KEYS.includes(key), `unknown key "${key}"`);
  need(/^[a-z0-9]+(-[a-z0-9]+)*$/.test(spec.id ?? ''), 'id must be lowercase words joined by dashes');
  need(`${spec.id}.json` === fileName, `the file must be named ${spec.id}.json`);
  need(isText(spec.platform), 'platform is missing');
  need(isText(spec.name), 'name is missing');
  need(typeof spec.dynamicText === 'boolean', 'dynamicText must be true or false');
  need([undefined, true, false].includes(spec.ignoreOuterSpaces), 'ignoreOuterSpaces must be true or false');
  need(
    Array.isArray(spec.doubleWidth) && spec.doubleWidth.every((d) => DOUBLE_WIDTH.includes(d)),
    `doubleWidth must be a list using only: ${DOUBLE_WIDTH.join(', ')}`,
  );
  need(
    Array.isArray(spec.rules) && spec.rules.every((r) => RULES.includes(r)),
    `rules must be a list using only: ${RULES.join(', ')}`,
  );

  const fields = Object.entries(spec.fields ?? {});
  need(fields.length > 0, 'fields is missing');
  for (const [name, field] of fields) {
    for (const key of Object.keys(field)) need(FIELD_KEYS.includes(key), `${name}: unknown key "${key}"`);
    need(/^[a-z]+(_[a-z]+)*$/.test(field.column ?? ''), `${name}: column must be lowercase words joined by underscores`);
    need(isCount(field.min), `${name}: min must be 0 or more`);
    for (const key of ['max', 'maxLength', 'recommendedLength', 'atLeastOneWithin']) {
      need(field[key] === undefined || (isCount(field[key]) && field[key] > 0), `${name}: ${key} must be 1 or more`);
    }
    need(field.max === undefined || field.max >= field.min, `${name}: max is smaller than min`);
    need(
      field.maxLength !== undefined || field.recommendedLength !== undefined,
      `${name}: set maxLength, recommendedLength or both`,
    );
    need(
      field.maxLength === undefined || field.recommendedLength === undefined || field.recommendedLength <= field.maxLength,
      `${name}: recommendedLength is larger than maxLength`,
    );
    need([undefined, true, false].includes(field.noEmoji), `${name}: noEmoji must be true or false`);
    for (const key of ['forbidden', 'unsupported']) {
      need(field[key] === undefined || isCharList(field[key]), `${name}: ${key} must be a list of characters`);
    }
  }

  need(Array.isArray(spec.sources) && spec.sources.length > 0, 'add at least one source');
  for (const source of Array.isArray(spec.sources) ? spec.sources : []) {
    need(/^https:\/\//.test(source.url ?? ''), 'every source needs an https url');
    need(isText(source.covers), 'every source must say what it covers');
    need(/^\d{4}-\d{2}-\d{2}$/.test(source.checkedOn ?? ''), 'checkedOn must look like 2026-12-26');
    need(STATUSES.includes(source.status), `status must be one of: ${STATUSES.join(', ')}`);
  }

  return problems;
}
