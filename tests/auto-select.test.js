import {test} from 'node:test';
import assert from 'node:assert/strict';
import {JSDOM} from 'jsdom';
import {review} from '../src/dom-controller.js';
import {autoSelect} from '../src/auto-select.js';
import {createMatcher} from '../src/matcher.js';

function setup(n, {pre=[], rerender=false, broken=false, mixed=false}={}) {
  const cards = Array.from({length:n}, (_,i)=>['term'+i,'value'+i]);
  const match = createMatcher(cards);
  const label = t=>'<span class="FormattedText" aria-label="'+t+'"></span>';
  const rows = cards.slice().reverse().map(([term,answer],i)=>{
    const options = i%2 ? [answer,'other'] : ['other',answer];
    if (mixed && i===0) term='unknown';
    if (mixed && i===1) options.fill(answer);
    return '<article aria-live="polite">'+label(term)+(mixed && i===2?'<img>':'')+
      options.map((text,j)=>'<section class="base'+(pre.includes(i)&&j===0?' chosen':'')+
        '" tabindex="0">'+label(text)+'</section>').join('')+'</article>';
  });
  const doc = new JSDOM('<section id="counter">'+pre.length+' / '+n+'</section>'+rows.join('')+
    '<button type="submit">Submit</button>', {pretendToBeVisual:true}).window.document;
  const counter = doc.querySelector('#counter');
  const clicks = [];
  let done = pre.length;
  doc.addEventListener('click', e=>{
    const article = e.target.closest('article');
    clicks.push([...doc.querySelectorAll('article')].indexOf(article));
    if(broken) return;
    e.target.classList.add('chosen');
    counter.textContent = (++done)+' / '+n;
    if(rerender) {
      const copy = article.cloneNode(true);
      copy.querySelectorAll('section').forEach(s=>s.removeAttribute('data-qtk-review'));
      article.replaceWith(copy);
    }
  });
  const view = review(doc,match,()=>assert.fail('unexpected invalidation'),true);
  let latest;
  function start(options={}) {
    return autoSelect(doc,match,s=>latest=s,{sleep:async()=>{},timeout:100,...options});
  }
  return {doc,clicks,start,state:()=>latest,close:()=>{view.clear();doc.defaultView.close();}};
}
for(const n of [10,20,60,112]) test('shuffled '+n+' with prefilled answers, React replacement and final guard',async()=>{
  const t = setup(n,{pre:[0,3],rerender:true});
  await t.start().finished;
  assert.equal(t.state().selected,n-3);
  assert.equal(t.state().skipped,3);
  assert.deepEqual(t.clicks,Array.from({length:n-1},(_,i)=>i).filter(i=>i!==0&&i!==3));
  assert.equal(t.doc.querySelectorAll('[data-qtk-review]').length,n);
  t.close();
});
test('last question already selected, leave another blank',async()=>{
  const t = setup(10,{pre:[9]});
  await t.start().finished;
  assert.equal(t.clicks.length,8);
  t.close();
});
test('missing, duplicate, image are skipped',async()=>{
  const t=setup(10,{mixed:true});
  await t.start().finished;
  assert.deepEqual(t.clicks,[3,4,5,6,7,8]);
  t.close();
});
test('click without confirmation stops on first failure',async()=>{
  const t=setup(10,{broken:true});
  await t.start().finished;
  assert.deepEqual(t.clicks,[0]);
  assert.equal(t.state().failed,1);
  assert.equal(t.state().selected,0);
  t.close();
});
test('counter discrepancy prevents writes',async()=>{
  const t=setup(10);
  t.doc.querySelector('#counter').textContent='1 / 10';
  await t.start().finished;
  assert.equal(t.clicks.length,0);
  t.close();
});
test('pause, resume and stop during delay',async()=>{
  const t=setup(10);
  let paused = false;
  const job=t.start({sleep:async ms=>{
    if(ms===500 && t.clicks.length===1) job.pause();
    if(ms===60) { paused=true;assert.deepEqual(t.clicks,[0]);job.resume(); }
    if(ms===500 && t.clicks.length===2) job.stop();
  }});
  await job.finished;
  assert.ok(paused);
  assert.deepEqual(t.clicks,[0,1]);
  t.close();
});
