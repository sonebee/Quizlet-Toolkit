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
test('text labels work with illustrations but not image-only or audio-only questions', () => {
  const icon = '<button><svg role="img" data-testid="icon-audio"></svg></button>';
  const prompt = icon + label('Moon');
  const doc = new JSDOM(article(prompt, choices) + article(prompt + '<img>', choices)
    + article(icon, choices) + article(prompt + '<svg role="img"></svg>', choices)
    + article('<img alt="Moon">', choices)
    + article(prompt, option('a')+'<section tabindex="0"><img alt="Trăng"></section>')).window.document;
  const session = review(doc, match, () => {});
  assert.equal(session.counts.unique, 2);
  assert.equal(session.counts.unsupported, 4);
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

test('localized set to test navigation, remount and cleanup',async()=>{
  const w = new JSDOM('<main></main>',{url:'https://quizlet.com/vn/123/demo-flash-cards/',runScripts:'outside-only'}).window;
  const doc=w.document;
  let panel;
  const attach=w.Element.prototype.attachShadow;
  w.Element.prototype.attachShadow=function(init){return panel=attach.call(this,init);};
  w.eval(readFileSync('quizlet-toolkit.user.js','utf8'));
  assert.equal(doc.querySelector('qtk-panel'),null);
  w.history.pushState({},'', '/vn/123/test?questionCount=10');
  doc.querySelector('main').innerHTML=valid;
  await Promise.resolve();
  assert.equal(doc.querySelectorAll('qtk-panel').length,1);
  let link;
  w.open=url=>{link=url;return null;};
  w.fetch=async()=>({ok:false,status:404});
  await panel.querySelector('#fetch').onclick();
  assert.equal(link,'https://quizlet.com/123/');
  doc.querySelector('qtk-panel').remove();
  await Promise.resolve();
  assert.equal(doc.querySelectorAll('qtk-panel').length,1);
  w.history.back();
  await new Promise(resolve=>w.addEventListener('popstate',resolve,{once:true}));
  assert.equal(doc.querySelector('qtk-panel'),null);
  assert.equal(doc.querySelector('style'),null);
  w.close();
});

test('61 text prompts with 42 illustrations, including late image insertion', async () => {
  const rows = Array.from({length:61},(_,i)=>article(
    label('Moon')+(i<42?'<img role="img" alt="">':''),
    choices+option('b')+option('c')));
  const doc = new JSDOM(rows.join('')+article(label('Moon')+'<img>', option('Trăng')+option('Trăng'))).window.document;
  const session = review(doc,match,()=>assert.fail('image insertion invalidated text'),true);
  assert.equal(session.counts.unique,61);
  assert.equal(session.counts.ambiguous,1);
  doc.querySelectorAll('article')[60].append(doc.createElement('img'));
  await Promise.resolve();
  assert.equal(doc.querySelectorAll('[data-qtk-review]').length,61);
  session.clear();
  doc.defaultView.close();
});

test('page counter overrides stale URL and newly rendered questions trigger a full rescan',async()=>{
  const w = new JSDOM('<section>0 / 112</section><main>'+valid.repeat(60)+'</main>',
    {url:'https://quizlet.com/123/test?questionCount=60',runScripts:'outside-only'}).window;
  let panel;
  const attach=w.Element.prototype.attachShadow;
  w.Element.prototype.attachShadow=function(init){return panel=attach.call(this,init);};
  w.eval(readFileSync('quizlet-toolkit.user.js','utf8'));
  const file=panel.querySelector('input[type=file]');
  Object.defineProperty(file,'files',{value:[{name:'demo.tsv',text:async ()=>'Moon\tTrăng'}]});
  await file.onchange();
  const output=panel.querySelector('output');
  assert.match(output.textContent,/Only 60\/112/);
  assert.doesNotMatch(output.textContent,/100\.0%/);
  assert.ok(panel.querySelector('#start').disabled);
  w.document.querySelector('main').insertAdjacentHTML('beforeend',valid.repeat(52));
  await new Promise(resolve=>setTimeout(resolve,350));
  assert.match(output.textContent,/112\/112 matches/);
  assert.equal(w.document.querySelectorAll('[data-qtk-review]').length,112);
  w.close();
});
