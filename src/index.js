import { countCharacters, hasEmoji, resolveDynamicText } from './count.js';
import { formats } from './formats.js';

export { countCharacters, formats };

const PHONE = /(?:\+|\b00)?\d(?:[\s().-]?\d){8,14}/;
const REPEATED_PUNCTUATION = /[!?؟]{2,}|[,،;؛]{2,}/;
// Direction marks, zero-width spaces and soft hyphens. They often come along
// when Arabic or Hebrew text is copied from a document or a chat.
// Zero-width joiners are left out because Persian, Arabic and emoji need them.
const HIDDEN = /[\u00AD\u200B\u200E\u200F\u202A-\u202E\u2060\u2066-\u2069\uFEFF]/g;

const toWesternDigits = (text) =>
  text
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));

const shown = (char) => (char === '\n' ? 'a line break' : `"${char}"`);
const label = (field) => field.replaceAll('_', ' ');

export function getFormat(id) {
  return formats.find((format) => format.id === id);
}

/**
 * Checks one ad.
 * @returns a list of issues. An empty list means nothing was found.
 */
export function lintAd(ad) {
  const { format: formatId, name: _name, ...fields } = ad;
  const format = getFormat(formatId);
  if (!format) {
    throw new Error(
      `Unknown format "${formatId}". Available formats: ${formats.map((f) => f.id).join(', ')}`,
    );
  }

  const issues = [];
  const add = (level, rule, message, extra = {}) => issues.push({ level, rule, message, ...extra });

  for (const key of Object.keys(fields)) {
    if (!Object.hasOwn(format.fields, key)) {
      add('error', 'unknown-field', `"${key}" is not a field of ${format.id}. Use: ${Object.keys(format.fields).join(', ')}`, {
        field: key,
      });
    }
  }

  for (const [field, spec] of Object.entries(format.fields)) {
    const given = fields[field] ?? [];
    const texts = (Array.isArray(given) ? given : [given]).map((text, index) => ({ text, index }));

    const wrongType = texts.find(({ text }) => typeof text !== 'string');
    if (wrongType) {
      add('error', 'not-text', `${label(field)} must contain only text`, { field, index: wrongType.index });
      continue;
    }

    const filled = texts.filter(({ text }) => text.trim() !== '');
    lintCount(field, spec, filled.length, add);

    let shortest = Infinity;
    for (const { text, index } of filled) {
      const length = lintText({ format, field, spec, text, index, add });
      shortest = Math.min(shortest, length);
    }

    if (spec.atLeastOneWithin && filled.length > 0 && shortest > spec.atLeastOneWithin) {
      add('warning', 'no-short-text', `at least one of the ${label(field)} should have ${spec.atLeastOneWithin} characters or fewer`, {
        field,
      });
    }

    if (format.rules.includes('duplicate')) lintDuplicates(field, filled, add);
  }

  return issues;
}

/** Checks several ads and keeps each result next to its ad. */
export function lintAds(ads) {
  return ads.map((ad) => ({ ad, issues: lintAd(ad) }));
}

function lintCount(field, spec, count, add) {
  if (count < spec.min) {
    add('error', 'too-few', `needs at least ${spec.min} ${label(field)}, found ${count}`, { field });
  }
  if (spec.max !== undefined && count > spec.max) {
    add('error', 'too-many', `allows at most ${spec.max} ${label(field)}, found ${count}`, { field });
  }
}

function lintText({ format, field, spec, text, index, add }) {
  const where = { field, index, text };
  const { text: measured, unmeasured } = format.dynamicText
    ? resolveDynamicText(text)
    : { text, unmeasured: [] };
  const length = countCharacters(measured, format);

  if (spec.maxLength !== undefined && length > spec.maxLength) {
    add('error', 'too-long', `${length - spec.maxLength} over the limit of ${spec.maxLength}`, {
      ...where, length, limit: spec.maxLength,
    });
  } else if (spec.recommendedLength !== undefined && length > spec.recommendedLength) {
    add('warning', 'over-recommended', `${length - spec.recommendedLength} over the recommended ${spec.recommendedLength}, so it may be cut off`, {
      ...where, length, limit: spec.recommendedLength,
    });
  }

  for (const part of unmeasured) {
    add('warning', 'unmeasured-dynamic-text', `${part} was not counted because its final length is not known`, where);
  }

  const hidden = text.match(HIDDEN);
  if (hidden) {
    add('warning', 'hidden-characters', `contains ${hidden.length} invisible character${hidden.length === 1 ? '' : 's'}, which may use up the limit`, where);
  }

  for (const char of spec.forbidden ?? []) {
    if (text.includes(char)) add('error', 'forbidden-character', `must not contain ${shown(char)}`, where);
  }
  if (spec.noEmoji && hasEmoji(text)) add('error', 'forbidden-character', 'must not contain emoji', where);
  for (const char of spec.unsupported ?? []) {
    if (text.includes(char)) add('warning', 'unsupported-character', `${shown(char)} does not work here`, where);
  }

  if (format.rules.includes('phone-number') && PHONE.test(toWesternDigits(text))) {
    add('warning', 'phone-number', 'looks like it contains a phone number, which the platform does not allow in ad text', where);
  }
  if (format.rules.includes('repeated-punctuation') && REPEATED_PUNCTUATION.test(text)) {
    add('warning', 'repeated-punctuation', 'repeats punctuation, which can get the ad disapproved', where);
  }

  return length;
}

function lintDuplicates(field, filled, add) {
  const seen = new Map();
  for (const { text, index } of filled) {
    const key = text.trim().replace(/\s+/g, ' ').toLowerCase();
    if (seen.has(key)) {
      add('warning', 'duplicate', `is the same as number ${seen.get(key) + 1}`, { field, index, text });
    } else {
      seen.set(key, index);
    }
  }
}
