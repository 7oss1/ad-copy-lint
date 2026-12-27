import { formats, getFormat } from './index.js';

/** Turns file bytes into text. Google Ads Editor exports are UTF-16 with a BOM. */
export function decode(bytes) {
  const encoding =
    bytes[0] === 0xff && bytes[1] === 0xfe ? 'utf-16le'
    : bytes[0] === 0xfe && bytes[1] === 0xff ? 'utf-16be'
    : 'utf-8';
  const text = new TextDecoder(encoding).decode(bytes);
  // Excel's plain "CSV" option saves Arabic in an old encoding that cannot be told apart safely.
  if (text.includes('\uFFFD')) {
    throw new Error('the text is not UTF-8. In Excel, save the file as "CSV UTF-8"');
  }
  return text;
}

/** Reads ads from JSON or from a table (CSV, semicolon or tab separated). */
export function readAds(content, defaultFormat) {
  if (content.trim() === '') throw new Error('the file is empty');
  return /^\s*[[{]/.test(content) ? readJson(content, defaultFormat) : readTable(content, defaultFormat);
}

function readJson(content, defaultFormat) {
  let data;
  try {
    data = JSON.parse(content);
  } catch (error) {
    throw new Error(`not valid JSON (${error.message})`);
  }
  return (Array.isArray(data) ? data : [data]).map((ad, index) => {
    if (ad === null || typeof ad !== 'object' || Array.isArray(ad)) {
      throw new Error(`item ${index + 1} is not an ad object`);
    }
    return { ...ad, name: ad.name ?? `ad ${index + 1}`, format: ad.format ?? required(defaultFormat, `item ${index + 1}`) };
  });
}

function readTable(content, defaultFormat) {
  const [header, ...rows] = parseTable(content);
  const columns = header.map((title) => title.trim().toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, ''));
  const formatColumn = columns.indexOf('format');
  const nameColumn = columns.findIndex((c) => c === 'name' || c === 'ad_name');

  const ads = [];
  rows.forEach((cells, rowIndex) => {
    if (cells.every((cell) => cell.trim() === '')) return;
    const line = `row ${rowIndex + 2}`;
    const formatId = cells[formatColumn]?.trim() || required(defaultFormat, line);
    const format = getFormat(formatId);
    if (!format) throw new Error(`${line}: unknown format "${formatId}". Available formats: ${formats.map((f) => f.id).join(', ')}`);

    const ad = { format: formatId, name: cells[nameColumn]?.trim() || line };
    let hasText = false;
    for (const [field, { column }] of Object.entries(format.fields)) {
      const pattern = new RegExp(`^${column}(?:_\\d+)?$`);
      const texts = [];
      columns.forEach((title, i) => {
        if (pattern.test(title)) texts.push(cells[i] ?? '');
      });
      if (texts.length > 0) ad[field] = texts;
      hasText ||= texts.some((text) => text.trim() !== '');
    }
    // Exports mix ads with campaign and keyword rows, which hold no ad text.
    if (hasText) ads.push(ad);
  });

  if (ads.length === 0) {
    throw new Error('found no ad text. Column titles should look like "Headline 1" and "Description 1"');
  }
  return ads;
}

function required(format, where) {
  if (!format) throw new Error(`${where} has no format. Add a "format" value or use --format`);
  return format;
}

function parseTable(content) {
  const text = content.replace(/^\uFEFF/, '');
  const firstLine = text.split(/\r?\n/, 1)[0];
  const separator = ['\t', ',', ';']
    .map((char) => ({ char, count: firstLine.split(char).length }))
    .sort((a, b) => b.count - a.count)[0].char;

  const rows = [[]];
  let cell = '';
  let quoted = false;
  const endCell = () => {
    rows.at(-1).push(cell);
    cell = '';
  };

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[i + 1] === '"') {
        cell += '"';
        i += 1;
      } else quoted = false;
    } else if (char === '"' && cell === '') quoted = true;
    else if (char === separator) endCell();
    else if (char === '\n') {
      endCell();
      rows.push([]);
    } else if (char !== '\r' || text[i + 1] !== '\n') cell += char;
  }
  if (quoted) throw new Error('a quoted cell is never closed');
  endCell();
  return rows;
}
