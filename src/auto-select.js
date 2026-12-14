import { articleSelector, optionSelector, readArticle } from './dom-controller.js';

const wait = ms => new Promise(resolve => setTimeout(resolve, ms));

// The current Quizlet layout adds one shared modifier to selected sections.
// Infer it from siblings, never from a generated class name. Require agreement
// with the global answered counter before accepting this representation.
function selectedIndex(nodes) {
  if (!nodes.length) return -1;
  const flags = nodes.map(n => n.getAttribute('aria-checked') ?? n.getAttribute('aria-selected'));
  if (flags.some(v => v !== null)) {
    if (!flags.every(v => v === 'false' || v === 'true') || flags.filter(v => v === 'true').length > 1) return null;
    return flags.indexOf('true');
  }
  const common = [...nodes[0].classList].filter(token => nodes.every(n => n.classList.contains(token)));
  if (!common.length) return null;
  const different = nodes.map(n => n.classList.length > common.length);
  if (different.filter(Boolean).length > 1) return null;
  return different.indexOf(true);
}

export function snapshot(doc) {
  const articles = [...doc.querySelectorAll(articleSelector)];
  const counters = [...doc.querySelectorAll('section:not([tabindex])')]
    .filter(node => !node.closest(articleSelector) && !node.querySelector('section'))
    .map(node => node.textContent.trim().match(/^(\d+)\s*\/\s*(\d+)$/))
    .filter(m => m && Number(m[2]) === articles.length);
  if (counters.length !== 1 || !articles.length) return null;
  const done = Number(counters[0][1]);
  const rows = articles.map(article => {
    const nodes = [...article.querySelectorAll(optionSelector)];
    return {article, nodes, selected:selectedIndex(nodes)};
  });
  if (rows.some(r => r.selected === null) || rows.filter(r=>r.selected >= 0).length !== done) return null;
  return { rows, done };
}

function signature(article) {
  const q = readArticle(article);
  return JSON.stringify([q.prompt, q.options.sort(), q.unsupported]);
}

export function autoSelect(doc, match, update, { delay = 500, timeout = 2000, sleep = wait } = {}) {
  const startURL = doc.location.href;
  const state = { phase:'running', selected:0, skipped:0, failed:0, total:0, message:'' };
  const emit = () => update({...state});
  const active = () => ['running','paused'].includes(state.phase);
  function finish(message) {
    state.phase = 'stopped';
    state.message = message;
    emit();
  }
  const blocked = () => doc.location.href !== startURL || doc.visibilityState === 'hidden' ||
    doc.querySelector('[role="dialog"],dialog[open]');
  async function run() {
    const initial = snapshot(doc);
    if (!initial || blocked()) return finish('Could not verify the answer count. Keep the test visible and check your selections.');
    const keys = initial.rows.map(r=>signature(r.article));
    state.total = keys.length;
    emit();
    let pending = false;
    try {
      for (let i = 0; i < keys.length; i++) {
        while (state.phase === 'paused') await sleep(60);
        if (!active()) return;
        const page = snapshot(doc);
        if (!page || blocked() || page.rows.length !== keys.length ||
            signature(page.rows[i].article) !== keys[i]) return finish('Test or counter changed. Scan again.');
        const {article, selected} = page.rows[i];
        const q = readArticle(article);
        const result = match(q);
        // Protect both the physical last question and the last unanswered one.
        if (selected >= 0 || result.status !== 'unique' || i === keys.length-1 ||
            page.done >= keys.length-1) {
          state.skipped++;
          emit();
          continue;
        }
        const target = q.sections[result.index];
        if (!target?.isConnected || target.closest('[hidden],[inert],[aria-disabled="true"]') ||
            target.querySelector('button,a,input,[type="submit"]') ||
            !target.hasAttribute('data-qtk-review')) return finish('Could not verify the highlighted option.');
        const answer = q.options[result.index];
        pending = true;
        target.click();
        for (let elapsed=0; elapsed < timeout; elapsed+=50) {
          await sleep(50);
          const after = snapshot(doc);
          if (!after || after.rows.length !== keys.length || after.done !== page.done+1) continue;
          const row = after.rows[i];
          if (row.selected < 0 || signature(row.article) !== keys[i]) continue;
          const fresh = readArticle(row.article);
          if (fresh.options[row.selected] !== answer || match(fresh).index !== row.selected) break;
          pending = false;
          state.selected++;
          break;
        }
        if (pending) throw Error('Selection not confirmed. Stopped for review.');
        emit();
        if (!active()) return;
        await sleep(Math.min(10000, Math.max(150, Number(delay) || 500)));
      }
      finish('Finished. Review the remaining questions yourself.');
    } catch (error) {
      if (pending) state.failed++;
      finish(error.message);
    }
  }
  return {
    pause() { if (state.phase === 'running') { state.phase = 'paused'; emit(); } },
    resume() { if (state.phase === 'paused') { state.phase = 'running'; emit(); } },
    stop() { if (active()) finish('Stopped.'); },
    finished: Promise.resolve().then(run)
  };
}
