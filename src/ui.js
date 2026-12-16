import { panel } from './panel.js';
import { importCards } from './extractor.js';
import { createMatcher } from './matcher.js';
import { articleSelector, readProgress, review } from './dom-controller.js';
import { autoSelect } from './auto-select.js';
import { loadSet, setURL, readSet } from './set-source.js';

const testPath = /^\/(?:[a-z]{2}(?:-[a-z]{2})?\/)?(\d+)\/test\/?$/i;
let current;
function syncPage() {
  const id = location.pathname.match(testPath)?.[1];
  if (current && (current.id !== id || !current.host.isConnected)) {
    current.dispose();
    current = null;
  }
  if (id && !current && !document.querySelector('qtk-panel')) current = mount(id);
}
syncPage();
window.addEventListener('popstate', syncPage);
window.addEventListener('pageshow', syncPage);
window.navigation?.addEventListener('currententrychange', syncPage);
new MutationObserver(syncPage).observe(document.body, {childList:true,subtree:true});

function mount(id) {
  const host = document.createElement('qtk-panel');
  const root = host.attachShadow({ mode: 'closed' });
  root.innerHTML = panel;
  document.body.append(host);
  const get = selector => root.querySelector(selector);
  const link = get('[type=url]'), file = get('[type=file]'), header = get('[type=checkbox]');
  const load = get('#fetch'), live = get('#live'), scan = get('#scan'), remove = get('#clear');
  const visibility = document.createElement('style');
  visibility.textContent = 'body:has([role="dialog"]:not([hidden],[aria-hidden="true"]),dialog[open]) qtk-panel {display:none!important}';
  document.head.append(visibility);
  const delimiter = root.querySelector('select');
  const output = root.querySelector('output');
  const mode = get('#mode'), start = get('#start'), pause = get('#pause'), stop = get('#stop');
  const delay = get('#delay'), progress = get('progress'), status = get('#status');
  let task, paused = false, matcher;
  mode.onchange = () => {
    task?.stop();
    get('#controls').hidden = mode.value !== 'auto';
  };
  start.onclick = () => {
    if (!session || start.disabled || mode.value !== 'auto' || !delay.reportValidity()) return;
    const run = generation;
    start.disabled = true;
    task = autoSelect(document, matcher, s => {
      if (run !== generation) return;
      const running = s.phase !== 'stopped';
      paused = s.phase === 'paused';
      pause.textContent = paused ? 'Resume' : 'Pause';
      pause.disabled = stop.disabled = !running;
      delay.disabled = start.disabled = running;
      progress.max = s.total || 1;
      progress.value = s.selected + s.skipped + s.failed;
      status.textContent = 'Selected ' + s.selected + ' · Skipped ' + s.skipped + ' · Failed ' +
        s.failed + ' · ' + (s.message || (paused ? 'Paused' : 'Running'));
    }, {delay:delay.valueAsNumber});
  };
  pause.onclick = () => paused ? task?.resume() : task?.pause();
  stop.onclick = () => task?.stop();
  let generation = 0, session, controller, timer, cached, watch;
  function reset(message) {
    generation++;
    delete output.dataset.ready;
    get('#long').hidden = true;
    task?.stop();
    task = null;
    pause.disabled = start.disabled = stop.disabled = true;
    delay.disabled = false;
    progress.value = 0;
    status.textContent = 'Scan a set to begin.';
    controller?.abort();
    watch?.disconnect();
    clearTimeout(timer);
    session?.clear();
    session = null;
    output.textContent = message;
  }
  function trackQuestions(sourceName, cards, run) {
    const requested = Number(new URLSearchParams(location.search).get('questionCount'));
    let expected, pending = false;
    const total = () => readProgress(document)?.total ||
      (Number.isSafeInteger(requested) && requested > 0 ? requested : null);
    function schedule() {
      if (pending || run !== generation) return;
      pending = true;
      task?.stop();
      start.disabled = true;
      delete output.dataset.ready;
      output.textContent = 'Questions changed. Refreshing matches…';
      timer = setTimeout(refresh, 120);
    }
    function refresh() {
      if (run !== generation) return;
      pending = false;
      session?.clear();
      session = null;
      expected = total();
      if (!document.querySelector(articleSelector)) {
        output.textContent = 'Waiting for Quizlet to display the questions…';
        return;
      }
      session = review(document, matcher, schedule, true);
      const c = session.counts;
      const partial = expected && expected !== c.total;
      start.disabled = !!partial || !c.unique;
      status.textContent = partial ? 'Waiting for the full test.' : 'Ready to start.';
      get('#long').hidden = Math.max(c.total, expected || 0) <= 100;
      if (!partial) output.dataset.ready = '';
      output.textContent = [
        partial ? 'Only ' + c.total + '/' + expected + ' questions detected. Scan incomplete.' :
          c.unique + '/' + c.total + ' matches · ' + (100*c.unique/c.total).toFixed(1) + '% coverage',
        sourceName + ' · ' + cards.length + ' cards',
        partial ? c.unique + '/' + c.total + ' loaded questions matched. Scroll through the test. New questions are scanned automatically.' : '',
        !partial && expected && expected < cards.length ? 'This test contains ' + expected + ' questions from the larger set.' : '',
        'Ambiguous ' + c.ambiguous + ' · Unmatched ' + c.unmatched + ' · Unsupported ' + c.unsupported,
        session.skipped.length ? 'Review questions ' + session.skipped.join(', ') : '',
      ].filter(Boolean).join('\n');
    }
    watch = new MutationObserver(() => {
      if (!pending && (expected !== total() || (!session && document.querySelector(articleSelector)))) schedule();
    });
    watch.observe(document.body, {childList:true, subtree:true, characterData:true});
    refresh();
  }
  file.onchange = () => {
    cached = null;
    link.value = '';
    live.hidden = true;
    delimiter.selectedIndex = /\.csv$/i.test(file.files[0]?.name) ? 1 : 0;
    return runScan();
  };
  header.onchange = delimiter.onchange = () => { cached = null; reset('File settings changed. Scan again.'); };
  remove.onclick = () => reset('Highlights cleared.');
  scan.onclick = () => runScan(!cached && !!link.value);
  link.oninput = event => {
    reset('Checking the link…');
    cached = null;
    live.hidden = true;
    file.value = '';
    if (link.value.trim() && event?.inputType === 'insertFromPaste') return runScan(true);
    if (link.value.trim()) timer = setTimeout(() => runScan(true), 500);
    else reset('Paste a set link.');
  };
  load.onclick = () => {
    link.value = location.origin + '/' + id + '/';
    cached = null;
    return runScan(true);
  };
  live.onclick = () => runScan(true);
  async function runScan(rendered = false) {
    reset('Loading cards…');
    const run = generation;
    live.hidden = true;
    try {
      let source = file.files[0];
      let cards = cached;
      if (link.value.trim()) {
        const url = setURL(link.value, id);
        source = { name: 'Quizlet ' + id };
        const tab = rendered && window.open(url, '_blank');
        if (tab) {
          tab.opener = null;
          for (let i = 0; i < 60; i++) {
            await new Promise(resolve => setTimeout(resolve, 500));
            if (run !== generation) return;
            if (tab.closed) throw Error('The set tab closed before all cards loaded.');
            try {
              setURL(tab.location.href, id);
              cards = readSet(tab.document);
              tab.close();
              break;
            } catch (e) { if (i === 59) throw e; }
          }
        } else if (!cards) {
          controller = new AbortController();
          timer = setTimeout(() => controller?.abort(), 20000);
          cards = await loadSet(url, id, controller.signal);
        }
      } else if (!cards) {
        if (!source) throw Error('Paste a set link or choose a local file.');
        cards = importCards(await source.text(), ['\t', ',', ';'][delimiter.selectedIndex], header.checked);
      }
      if (run !== generation) return;
      clearTimeout(timer);
      cached = cards;
      matcher = createMatcher(cards);
      trackQuestions(source.name, cards, run);
    } catch (error) {
      if (run === generation) {
        reset(error.message);
        try { setURL(link.value, id); live.hidden = !!cached; } catch { live.hidden = true; }
      }
    }
  }
  return { id, host, dispose() {
    reset('');
    host.remove();
    visibility.remove();
  }};
}
