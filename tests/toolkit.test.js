import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { JSDOM } from 'jsdom';
import { importCards } from '../src/extractor.js';
import { createMatcher } from '../src/matcher.js';
import { review } from '../src/dom-controller.js';

test('CSV BOM, header, quotes, embedded newline', () => {
  assert.deepEqual(importCards('\uFEFFa,b\r\n"x,y","a""b\nc"', ',', true), [['x,y','a"b\nc']]);
});
test('TSV and semicolon', () => {
  assert.deepEqual(importCards('a\tb\n'), importCards('a;b',';'));
});
test('reject broken input', () => {
  assert.throws(() => importCards('%PDF-1.4\n'), /PDF/);
  for (const text of ['', 'a\t', 'a\tb\tc', 'a\t"b', 'a,b']) assert.throws(() => importCards(text));
});

const match = createMatcher(importCards("Moon\tTrăng\nmoon\tTrăng\none's   turn\tlượt\nbat (n)\tgậy\nx\ty\nx\tz"));
for (const [prompt, options, expected] of [
  ['Moon', ['Trăng','a'], 0],
  ['one’s turn', ['b','lượt'], 1],
  ['TRĂNG'.normalize('NFD'), ['a','moon'], 1],
  ['moon', ['a','Trăng'], 1],
  ['bat (n)', ['gậy','a'], 0],
  ['bat', ['gậy','a'], 'unmatched'],
  ['x', ['y','b'], 'ambiguous'],
  ['Moon', ['Trăng','trăng'], 'ambiguous'],
  ['Moon', ['abc','def'], 'unmatched'],
  ['unknown', ['moon','abc'], 'unmatched'],
  ['', ['a','b'], 'unsupported'],
  ['Moon', ['Trăng',null], 'unsupported'],
]) test(JSON.stringify([prompt, options]), () => {
  assert.deepEqual(match({ prompt, options }), typeof expected === 'number'
    ? { status:'unique', index:expected } : { status:expected });
});

const label = value => '<span class="FormattedText" aria-label="'+value+'"></span>';
const option = value => '<section tabindex="0">'+label(value)+'</section>';
const article = (prompt, choices) => '<article aria-live="polite">'+prompt+choices+'</article>';
const choices = option('a')+option('Trăng');
const valid = article(label('Moon'), choices);
test('audio control is decorative, question images remain unsupported', () => {
  const icon = '<button><svg role="img" data-testid="icon-audio"></svg></button>';
  const prompt = icon + label('Moon');
  const doc = new JSDOM(article(prompt, choices) + article(prompt + '<img>', choices)
    + article(icon, choices) + article(prompt + '<svg role="img"></svg>', choices)).window.document;
  const session = review(doc, match, () => {});
  assert.equal(session.counts.unique, 1);
  assert.equal(session.counts.unsupported, 3);
  session.clear();
});
test('partial selector drift cannot hide duplicate or masquerade as prompt', () => {
  const changed = option('Moon').replace('tabindex="0"', 'tabindex="-1"');
  const doc = new JSDOM(article(changed, choices)).window.document;
  const session = review(doc, match, () => {});
  assert.equal(session.counts.unsupported, 1);
  session.clear();
});
test('mixed DOM, no clicks, stale labels', async () => {
  const doc = new JSDOM(valid + article('<img>', choices) +
    article(label('x'), option('y')+option('a')) + article(label('u'), choices) +
    article(label('Moon')+label('other'), choices)).window.document;
  let clicks = 0, stale = false;
  doc.onclick = () => clicks++;
  const { counts } = review(doc, match, () => stale = true);
  assert.deepEqual(counts, { total:5, unique:1, unsupported:2, ambiguous:1, unmatched:1 });
  assert.equal(doc.querySelector('[data-qtk-review] span').getAttribute('aria-label'), 'Trăng');
  doc.querySelector('span').setAttribute('aria-label','changed');
  await Promise.resolve();
  assert.ok(stale);
  assert.equal(doc.querySelector('[data-qtk-review]'), null);
  assert.equal(clicks, 0);
});
test('replaced article clears detached nodes and selector drift fails', async () => {
  const doc = new JSDOM(valid).window.document;
  review(doc, match, () => {});
  const old = doc.querySelector('[data-qtk-review]');
  doc.body.innerHTML = '<article>'+choices+'</article>';
  await Promise.resolve();
  assert.ok(!old.hasAttribute('data-qtk-review'));
  assert.throws(() => review(doc, match, () => {}));
});
test('packaged userscript, import, review, clear', async () => {
  const w = new JSDOM(valid, {url:'https://quizlet.com/123/test?questionCount=112',runScripts:'outside-only'}).window;
  let panel;
  const attach = w.Element.prototype.attachShadow;
  w.Element.prototype.attachShadow = function(init) { return panel = attach.call(this, init); };
  w.eval(readFileSync('quizlet-toolkit.user.js','utf8'));
  assert.equal(w.document.querySelector('[data-qtk-review]'),null);
  const file = panel.querySelector('input[type=file]');
  Object.defineProperty(file,'files',{value:[{name:'demo.tsv',text:async ()=>'Moon\tTrăng'}]});
  await file.onchange();
  assert.equal(panel.querySelector('#mode').value,'highlight');
  assert.ok(panel.querySelector('#controls').hidden);
  assert.equal(panel.querySelector('#long').hidden,false);
  assert.match(panel.querySelector('output').textContent,/Only 1\/112/);
  assert.match(panel.querySelector('output').textContent,/1\/1/);
  assert.ok(w.document.querySelector('[data-qtk-review]'));
  for (const count of [100,101]) {
    w.history.replaceState(null,'','?questionCount='+count);
    await panel.querySelector('#scan').onclick();
    assert.equal(panel.querySelector('#long').hidden,count<=100);
  }
  panel.querySelector('#clear').click();
  assert.equal(w.document.querySelector('[data-qtk-review]'),null);
  assert.ok(panel.querySelector('#long').hidden);
});
