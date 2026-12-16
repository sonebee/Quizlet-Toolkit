export const articleSelector = 'article[aria-live="polite"]';
export const optionSelector = 'section[tabindex="0"]';
const labelSelector = '.FormattedText[aria-label]';

// The number of flashcards, the configured test size and the rendered rows
// are independent. Prefer the live progress counter over a stale URL.
export function readProgress(doc) {
  const counters = [...doc.querySelectorAll('section:not([tabindex])')]
    .filter(node => !node.closest('article,[hidden],[aria-hidden="true"]') && !node.querySelector('section'))
    .map(node => node.textContent.trim().match(/^(\d+)\s*\/\s*(\d+)$/))
    .filter(m => m && Number(m[2]) > 0 && Number(m[1]) <= Number(m[2]));
  if (counters.length !== 1) return null;
  return {done:Number(counters[0][1]), total:Number(counters[0][2])};
}

export function readArticle(article) {
  const sections = [...article.querySelectorAll(optionSelector)];
  const prompts = [...article.querySelectorAll(labelSelector)]
    .filter(node => !node.closest(optionSelector));
  const options = sections.map(section => {
    const nodes = section.querySelectorAll(labelSelector);
    return nodes.length === 1 ? nodes[0].getAttribute('aria-label') : null;
  });
  // A flashcard can include an illustration alongside its term. Never use
  // alt text to fill in a missing label or infer the answer from the image.
  const hasUnsupportedMedia = [...article.querySelectorAll('video, audio, canvas, [role="img"], svg')]
    .some(node => !node.matches('img, button svg[data-testid="icon-audio"]'));
  const unsupported = prompts.length !== 1 || hasUnsupportedMedia ||
    !prompts[0]?.getAttribute('aria-label')?.trim() || options.some(text => !text?.trim()) ||
    !!article.querySelector('article, [hidden], [aria-hidden="true"] .FormattedText') ||
    !!article.querySelector('section[tabindex]:not([tabindex="0"]) .FormattedText') ||
    sections.some(section => section.querySelector('section'));
  return { sections, options, prompt: prompts[0]?.getAttribute('aria-label'), unsupported };
}

export function review(doc, match, invalidate, maintain = false) {
  const articles = [...doc.querySelectorAll(articleSelector)];
  if (!articles.length) throw Error('No supported questions found on this page.');
  const counts = { total: articles.length, unique: 0, ambiguous: 0, unmatched: 0, unsupported: 0 };
  let marked = [];
  const skipped = [];
  const results = [];
  for (const [i, article] of articles.entries()) {
    const question = readArticle(article);
    const result = match(question);
    counts[result.status]++;
    results.push(result.status);
    if (result.status === 'unique') marked.push(question.sections[result.index]);
    else skipped.push(i + 1);
  }
  const style = doc.createElement('style');
  style.textContent = '[data-qtk-review] { background-color:#bbf7d0!important; outline:3px solid #15803d!important; }';
  doc.head.append(style);
  marked.forEach(node => node.setAttribute('data-qtk-review', ''));
  const observer = new doc.defaultView.MutationObserver(records => {
    const changed = records.some(record =>
      record.target.closest?.(articleSelector) ||
      record.target.parentElement?.closest(articleSelector) ||
      articles.includes(record.target) ||
      [...record.addedNodes, ...record.removedNodes].some(node =>
        node.matches?.(articleSelector) || node.querySelector?.(articleSelector)));
    if (changed) {
      if (maintain) {
        const current = [...doc.querySelectorAll(articleSelector)];
        const next = [];
        const statuses = [];
        for (const [i, article] of current.entries()) {
          const q = readArticle(article);
          const result = match(q);
          if (result.status === 'unique') next.push(q.sections[result.index]);
          statuses.push(result.status);
        }
        if (current.length === counts.total && statuses.every((status,i) => status === results[i])) {
          const keep = new Set(next);
          for (const node of marked) if (!keep.has(node)) node.removeAttribute('data-qtk-review');
          for (const node of next) if (!node.hasAttribute('data-qtk-review')) node.setAttribute('data-qtk-review','');
          marked = next;
          return;
        }
      }
      clear();
      invalidate();
    }
  });
  function clear() {
    observer.disconnect();
    style.remove();
    marked.forEach(node => node.removeAttribute('data-qtk-review'));
  }
  observer.observe(doc.body, {
    subtree: true, childList: true, characterData: true,
    attributeFilter: ['aria-label', 'aria-live', 'tabindex', 'hidden', 'aria-hidden', 'class', 'role', 'data-testid'],
  });
  return { counts, skipped, clear };
}
