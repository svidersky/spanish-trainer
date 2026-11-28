// Compares a typed Answer with the correct Phrase: highlights differences, never grades.
(function (root) {
  'use strict';

  // Character diff based on the longest common subsequence.
  // same — matches, extra — the learner typed it but it is not in the Phrase,
  // missing — in the Phrase but the learner did not type it.
  function diffChars(typed, correct) {
    const a = Array.from(typed);
    const b = Array.from(correct);
    const n = a.length, m = b.length;
    const dp = Array.from({ length: n + 1 }, () => new Array(m + 1).fill(0));
    for (let i = n - 1; i >= 0; i--) {
      for (let j = m - 1; j >= 0; j--) {
        dp[i][j] = a[i] === b[j] ? dp[i + 1][j + 1] + 1 : Math.max(dp[i + 1][j], dp[i][j + 1]);
      }
    }
    const ops = [];
    let i = 0, j = 0;
    while (i < n && j < m) {
      if (a[i] === b[j]) { push(ops, 'same', a[i]); i++; j++; }
      else if (dp[i + 1][j] >= dp[i][j + 1]) { push(ops, 'extra', a[i]); i++; }
      else { push(ops, 'missing', b[j]); j++; }
    }
    while (i < n) push(ops, 'extra', a[i++]);
    while (j < m) push(ops, 'missing', b[j++]);
    return ops;
  }

  // Merges adjacent characters of the same type into one chunk.
  function push(ops, type, ch) {
    const last = ops[ops.length - 1];
    if (last && last.type === type) last.text += ch;
    else ops.push({ type, text: ch });
  }

  // Case, punctuation of any kind and extra whitespace never count. A punctuation mark
  // separates words like a space. With accents off, á é í ó ú ü count as plain letters too,
  // but ñ stays a letter of its own (año ≠ ano).
  function key(s, accents) {
    let k = s.normalize('NFC').toLowerCase().replace(/\p{P}/gu, ' ');
    // U+0303 is the tilde of ñ; every other combining mark is an accent.
    if (!accents) k = k.normalize('NFD').replace(/[̀-̂̄-ͯ]/g, '').normalize('NFC');
    return k.replace(/\s+/g, ' ').trim();
  }

  // Ignores accents, ñ→n, case, punctuation and extra whitespace.
  function loose(s) {
    return key(s, false).normalize('NFD').replace(/[̀-ͯ]/g, '');
  }

  // 'exact' — character for character; 'equivalent' — only what never counts differs
  // (case, punctuation, and accents when { accents: false }); 'almost' — only accents or ñ
  // differ; 'different'; 'empty'.
  function compare(typed, correct, { accents = true } = {}) {
    const t = typed.trim().replace(/\s+/g, ' ');
    if (!t) return 'empty';
    if (t === correct) return 'exact';
    if (key(t, accents) === key(correct, accents)) return 'equivalent';
    if (loose(t) === loose(correct)) return 'almost';
    return 'different';
  }

  const Diff = { diffChars, compare, loose };
  if (typeof module !== 'undefined' && module.exports) module.exports = Diff;
  else root.Diff = Diff;
})(typeof window !== 'undefined' ? window : globalThis);
