import assert from 'node:assert/strict';
import { test } from 'node:test';
import { countCharacters, formats, lintAd } from '../src/index.js';

const google = (changes = {}) => ({
  format: 'google-rsa',
  headlines: ['Handmade leather bags', 'Free delivery in Cairo', 'Order online today'],
  descriptions: ['Every bag is cut and sewn by hand in our workshop.', 'Pay on delivery. Return within 14 days.'],
  ...changes,
});
const rules = (ad) => lintAd(ad).map((issue) => issue.rule);

test('a correct ad has no issues', () => {
  assert.deepEqual(lintAd(google()), []);
});

test('text exactly at the limit passes and one more character fails', () => {
  const at = google({ headlines: ['a'.repeat(30), 'Two', 'Three'] });
  const over = google({ headlines: ['a'.repeat(31), 'Two', 'Three'] });
  assert.deepEqual(lintAd(at), []);
  const [issue] = lintAd(over);
  assert.equal(issue.rule, 'too-long');
  assert.equal(issue.length, 31);
  assert.equal(issue.limit, 30);
  assert.equal(issue.index, 0);
});

test('counts the number of headlines and descriptions', () => {
  assert.deepEqual(rules(google({ headlines: ['One', 'Two'] })), ['too-few']);
  assert.deepEqual(rules(google({ descriptions: ['1', '2', '3', '4', '5'] })), ['too-many']);
  assert.deepEqual(rules(google({ headlines: ['One', 'Two', '  '] })), ['too-few']);
  assert.deepEqual(rules({ format: 'google-rsa' }), ['too-few', 'too-few']);
});

test('Chinese, Japanese and Korean characters count as two on Google', () => {
  assert.equal(countCharacters('手作り', { doubleWidth: ['cjk'] }), 6);
  assert.equal(countCharacters('가방', { doubleWidth: ['cjk'] }), 4);
  assert.equal(countCharacters('手作り'), 3);
  assert.deepEqual(rules(google({ headlines: ['字'.repeat(15), 'Two', 'Three'] })), []);
  assert.deepEqual(rules(google({ headlines: ['字'.repeat(16), 'Two', 'Three'] })), ['too-long']);
});

test('Arabic letters count as one', () => {
  assert.equal(countCharacters('شنط جلد يدوي', { doubleWidth: ['cjk', 'emoji'] }), 12);
});

test('emoji count as two on Microsoft only', () => {
  const headlines = [`${'a'.repeat(28)}🎁🎁`, 'Two', 'Three'];
  assert.deepEqual(rules(google({ headlines })), []);
  assert.deepEqual(rules({ ...google({ headlines }), format: 'microsoft-rsa' }), ['too-long']);
});

test('dynamic text is measured by its default', () => {
  assert.deepEqual(rules(google({ headlines: ['{KeyWord:Leather bags} on sale now', 'Two', 'Three'] })), []);
  assert.deepEqual(rules(google({ headlines: [`{KeyWord:${'a'.repeat(31)}}`, 'Two', 'Three'] })), ['too-long']);
  assert.deepEqual(rules(google({ headlines: ['{LOCATION(City):Cairo} bags', 'Two', 'Three'] })), []);
  assert.deepEqual(rules(google({ headlines: ['Ends in {COUNTDOWN(2027/01/01)}', 'Two', 'Three'] })), [
    'unmeasured-dynamic-text',
  ]);
});

test('finds duplicates regardless of case and spacing', () => {
  assert.deepEqual(rules(google({ headlines: ['Free delivery', 'free  DELIVERY', 'Three', 'Four'] })), ['duplicate']);
});

test('finds phone numbers, including Arabic digits, but not prices or dates', () => {
  for (const text of ['Call 0100 123 4567', 'Call +20 100 123 4567', 'اتصل ٠١٠٠١٢٣٤٥٦٧']) {
    assert.deepEqual(rules(google({ headlines: [text, 'Two', 'Three'] })), ['phone-number'], text);
  }
  for (const text of ['Now 1,299 EGP', 'Until 31/12/2026', 'Sale 26.12.2026', 'خصم ٥٠٪']) {
    assert.deepEqual(rules(google({ headlines: [text, 'Two', 'Three'] })), [], text);
  }
});

test('finds repeated punctuation in both scripts', () => {
  for (const text of ['Buy now!!', 'محتاج شنطة؟؟']) {
    assert.deepEqual(rules(google({ headlines: [text, 'Two', 'Three'] })), ['repeated-punctuation'], text);
  }
});

test('finds invisible characters but leaves joiners alone', () => {
  assert.deepEqual(rules(google({ headlines: ['\u200Fشنط جلد\u200F', 'Two', 'Three'] })), ['hidden-characters']);
  assert.deepEqual(rules(google({ headlines: ['می\u200Cخواهم', 'Two', 'Three'] })), []);
});

test('Performance Max wants one short headline', () => {
  const ad = {
    format: 'google-pmax',
    headlines: ['Handmade leather bags', 'Free delivery in Cairo', 'Order your bag online'],
    long_headlines: ['Handmade leather bags, cut and sewn in Cairo'],
    descriptions: ['Every bag is made by hand.', 'Return within 14 days.'],
    business_name: 'Example Bags',
  };
  assert.deepEqual(rules(ad), ['no-short-text']);
  assert.deepEqual(rules({ ...ad, headlines: [...ad.headlines, 'Shop now'] }), []);
});

test('Microsoft paths must not contain a slash', () => {
  assert.deepEqual(rules({ ...google({ paths: ['bags/men'] }), format: 'microsoft-rsa' }), ['forbidden-character']);
});

test('recommendations are warnings, limits are errors', () => {
  const meta = lintAd({ format: 'meta-feed-image', headline: 'a'.repeat(28) });
  assert.deepEqual(meta.map((i) => [i.level, i.rule]), [['warning', 'over-recommended']]);
  const linkedin = lintAd({ format: 'linkedin-video', headline: 'a'.repeat(201) });
  assert.deepEqual(linkedin.map((i) => [i.level, i.rule]), [['error', 'too-long']]);
});

test('TikTok captions warn about hashtags and mentions', () => {
  assert.deepEqual(rules({ format: 'tiktok-in-feed', caption: 'New bags #cairo' }), ['unsupported-character']);
});

test('TikTok rejects braces everywhere and emoji in the account name', () => {
  assert.deepEqual(rules({ format: 'tiktok-in-feed', caption: 'New {bags} 🎁' }), ['forbidden-character', 'forbidden-character']);
  assert.deepEqual(rules({ format: 'tiktok-in-feed', account_name: 'Bags 🎁' }), ['forbidden-character']);
  assert.deepEqual(rules({ format: 'tiktok-in-feed', account_name: 'Bags®' }), []);
});

test('TikTok does not count spaces at the start and end', () => {
  assert.deepEqual(rules({ format: 'tiktok-in-feed', account_name: `  ${'a'.repeat(20)}  ` }), []);
  assert.deepEqual(rules({ format: 'tiktok-in-feed', account_name: `${'a'.repeat(10)} ${'a'.repeat(10)}` }), ['too-long']);
  assert.deepEqual(rules({ format: 'tiktok-in-feed', caption: '字'.repeat(50) }), []);
  assert.deepEqual(rules({ format: 'tiktok-in-feed', caption: '字'.repeat(51) }), ['over-recommended']);
});

test('trademark symbols are not emoji unless shown as one', () => {
  assert.equal(countCharacters('®™©', { doubleWidth: ['emoji'] }), 3);
  assert.equal(countCharacters('🎁', { doubleWidth: ['emoji'] }), 2);
  assert.equal(countCharacters('❤\uFE0F', { doubleWidth: ['emoji'] }), 3);
});

test('a misspelled field is reported instead of being skipped', () => {
  const issues = lintAd(google({ headline: ['One'] }));
  assert.equal(issues[0].rule, 'unknown-field');
});

test('wrong input is reported clearly', () => {
  assert.throws(() => lintAd({ format: 'nope' }), /Unknown format "nope"/);
  assert.deepEqual(rules(google({ headlines: ['One', 2, 'Three'] })), ['not-text']);
});

test('every format has a source for its limits', () => {
  for (const format of formats) assert.ok(format.sources.length > 0, format.id);
});
