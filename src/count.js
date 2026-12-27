// Wide Chinese, Japanese and Korean characters, including full-width punctuation.
// Half-width katakana and hangul (U+FF61 to U+FFDC) are left out on purpose.
const CJK =
  /[\u1100-\u115F\u2E80-\u303E\u3041-\u33FF\u3400-\u4DBF\u4E00-\u9FFF\uA960-\uA97F\uAC00-\uD7A3\uF900-\uFAFF\uFE30-\uFE6F\uFF01-\uFF60\uFFE0-\uFFE6\u{20000}-\u{3FFFD}]/u;
const EMOJI = /\p{Extended_Pictographic}|\p{Regional_Indicator}/u;

/**
 * Counts text the way an ad platform does.
 * Every Unicode code point is 1, and the kinds listed in doubleWidth are 2.
 */
export function countCharacters(text, { doubleWidth = [] } = {}) {
  const cjk = doubleWidth.includes('cjk');
  const emoji = doubleWidth.includes('emoji');
  let total = 0;
  for (const char of text) {
    total += (cjk && CJK.test(char)) || (emoji && EMOJI.test(char)) ? 2 : 1;
  }
  return total;
}

/**
 * Replaces {KeyWord:Default text} and similar with the default text, because
 * that is what the platform measures. Parts without a default are returned
 * in "unmeasured", since their final length is not known here.
 */
export function resolveDynamicText(text) {
  const unmeasured = [];
  const resolved = text.replace(/\{([^{}]*)\}/g, (whole, inner) => {
    const match = /^(?:keyword|param\d|customizer\.[^:]+|location\([^)]*\)):(.*)$/isu.exec(inner);
    if (match) return match[1];
    unmeasured.push(whole);
    return '';
  });
  return { text: resolved, unmeasured };
}
