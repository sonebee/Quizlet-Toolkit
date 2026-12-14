export function normalize(value) {
  if (typeof value !== 'string') return '';
  return value.normalize('NFC').replace(/[‘’]/gu, "'").replace(/[“”]/gu, '"')
    .replace(/[‐‑]/gu, '-').replace(/\s+/gu, ' ').trim().toLowerCase();
}

export function createMatcher(cards) {
  const index = new Map();
  function add(key, value) {
    if (!key || !value) throw Error('Both sides of each card need text.');
    if (!index.has(key)) index.set(key, new Set());
    index.get(key).add(value);
  }
  for (const [term, definition] of cards) {
    const a = normalize(term), b = normalize(definition);
    add(a, b);
    add(b, a);
  }

  return ({ prompt, options, unsupported }) => {
    const key = normalize(prompt);
    if (unsupported || !key || !Array.isArray(options) || options.length < 2 ||
        options.some(option => !normalize(option))) return { status: 'unsupported' };
    const answers = index.get(key);
    if (!answers) return { status: 'unmatched' };
    if (answers.size !== 1) return { status: 'ambiguous' };
    const hits = [];
    options.forEach((value, i) => {
      if (answers.has(normalize(value))) hits.push(i);
    });
    if (hits.length === 1) return { status: 'unique', index: hits[0] };
    return { status: hits.length ? 'ambiguous' : 'unmatched' };
  };
}
