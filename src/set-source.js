export function setURL(value, expected) {
  let url;
  try { url = new URL(value.trim()); } catch { throw Error('Paste an HTTPS Quizlet set link.'); }
  const match = url.pathname.match(/^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(\d+)(?:\/(?:[^/]*-)?flash-cards)?\/?$/i);
  if (!match || url.origin !== 'https://quizlet.com' || url.username || url.password) {
    throw Error('This link does not point to a Quizlet set.');
  }
  if (match[1] !== expected) throw Error('The set ID must match the current test.');
  return url.origin + url.pathname;
}

export function readSet(root) {
  const lists = root.querySelectorAll('[data-testid="terms-list"]');
  const list = lists[0];
  if (lists.length !== 1) throw Error('Could not identify a single card list.');
  const parent = list.parentElement;
  const heading = [...parent.children].filter(n => n !== list).map(n => n.textContent).join(' ');
  const count = heading.match(/\(\s*([\d.,\s]+)\s*\)/g);
  if (count?.length !== 1) throw Error('Could not verify the total card count.');
  const expected = Number(count[0].replace(/\D/g, ''));
  const rows = [...list.querySelectorAll('.SetPageTermsList-term')];
  if (!expected || rows.length !== expected) {
    throw Error('Loaded only ' + rows.length + '/' + expected + ' cards. Open the full set to continue.');
  }
  return rows.map((row, i) => {
    const sides = [...row.querySelectorAll('[data-testid="set-page-term-card-side"]')];
    const pair = sides.map(side => {
      const labels = side.querySelectorAll('.TermText');
      if (labels.length !== 1) return '';
      const copy = labels[0].cloneNode(true);
      copy.querySelectorAll('br').forEach(br => br.replaceWith(' '));
      return copy.textContent.trim();
    });
    if (pair.length !== 2 || pair.some(v => !v)) throw Error('Card ' + (i+1) + ' needs text on both sides.');
    return pair;
  });
}

export async function loadSet(value, expected, signal) {
  const url = setURL(value, expected);
  const response = await fetch(url, { mode:'same-origin', credentials:'same-origin', signal });
  if (!response.ok) throw Error('Could not load the set (HTTP ' + response.status + ').');
  setURL(response.url, expected);
  const inert = document.createElement('template');
  inert.innerHTML = await response.text();
  return readSet(inert.content);
}
