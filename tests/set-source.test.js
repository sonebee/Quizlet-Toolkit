import { test } from 'node:test';
import assert from 'node:assert/strict';
import { JSDOM } from 'jsdom';
import { readFileSync } from 'node:fs';
import { setURL, readSet } from '../src/set-source.js';

const row = '<div class="SetPageTermsList-term">' +
  ['x','y'].map(s=>'<div data-testid="set-page-term-card-side"><span class="TermText">'+s+'</span></div>').join('') + '</div>';
const html = '<div><span>Terms in this set (1)</span><section data-testid="terms-list">'+row+'</section></div>';
const doc = text => new JSDOM(text).window.document;
const link = 'https://quizlet.com/vn/123/demo-flash-cards/';
test('accept set links only, discard tracking and check ID', () => {
  assert.equal(setURL(link+'?x=1#test','123'), link);
  for(const bad of ['https://quizlet.com/124/', 'https://quizlet.com/123/test',
    'https://quizlet.com.example.org/123/', 'http://quizlet.com/123', 'https://a@quizlet.com/123/']) {
    assert.throws(()=>setURL(bad,'123'));
  }
});
test('extract both sides within each card, reject incomplete lists', () => {
  assert.deepEqual(readSet(doc(html)), [['x','y']]);
  for(const bad of [html.replace('(1)','(2)'), html.replace('>x<','><'),html+html,html.replace('TermText','other')]) {
    assert.throws(()=>readSet(doc(bad)));
  }
});
test('packaged link workflow ignores obsolete responses and reuses loaded cards',async()=>{
  const w = new JSDOM('<article aria-live="polite"><b class="FormattedText" aria-label="x"></b>'+
    ['z','y'].map(x=>'<section tabindex="0"><b class="FormattedText" aria-label="'+x+'"></b></section>').join('')+
    '</article>',{url:'https://quizlet.com/123/test',runScripts:'outside-only'}).window;
  let panel, finish, calls=0;
  w.open = () => null;
  const attach = w.Element.prototype.attachShadow;
  w.Element.prototype.attachShadow = function(init){return panel=attach.call(this,init);};
  const reply = {url:link,ok:true,text:async()=>html};
  w.fetch = async()=> ++calls===1 ? new Promise(resolve=>{finish=resolve;}) : reply;
  w.eval(readFileSync('quizlet-toolkit.user.js','utf8'));
  const pending = panel.querySelector('#fetch').onclick();
  const input=panel.querySelector('input[type=url]');
  input.value=link;
  input.oninput();
  await new Promise(resolve=>setTimeout(resolve,550));
  finish({...reply,ok:false});
  await pending;
  assert.match(panel.querySelector('output').textContent,/1\/1/);
  await panel.querySelector('#scan').onclick();
  assert.equal(calls,2);
  assert.equal(w.document.querySelector('[data-qtk-review] b').getAttribute('aria-label'),'y');
  let closed = false;
  w.open = url => {
    assert.equal(url,link);
    return { location:{href:url}, document:doc(html), close(){closed=true;} };
  };
  await input.oninput({inputType:'insertFromPaste'});
  assert.equal(closed,true);
  assert.equal(calls,2);
  assert.match(panel.querySelector('output').textContent,/1\/1/);
  w.close();
});
