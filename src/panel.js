export const panel = `
<style>
:host{all:initial;position:fixed;right:14px;bottom:14px;z-index:2147483646;
  width:min(354px,calc(100vw - 28px));font:14px/1.45 system-ui,sans-serif;color:#20223d;color-scheme:light}
*{box-sizing:border-box}
[hidden]{display:none!important}
.shell{background:white;border-radius:20px;overflow:auto;max-height:calc(100dvh - 28px);
  box-shadow:0 14px 52px #15113730,0 2px 8px #15113710;border:1px solid #dfdff0}
summary{cursor:pointer;font-weight:650;list-style:none}
summary::-webkit-details-marker{display:none}
.shell>summary{display:flex;align-items:center;gap:10px;color:white;padding:14px 16px;
  background:linear-gradient(115deg,#232046,#413777);font-size:16px}
.brand{background:#cdc5ff;color:#27204d;display:grid;place-items:center;width:32px;height:32px;border-radius:10px}
summary::after{content:'+';margin-left:auto;font-size:18px}
details[open]>summary::after{content:'−'}
main,#controls{display:grid;gap:10px}
main{padding:16px;grid-template-columns:minmax(0,1fr)}
label,summary,button,select{font-size:13px;font-weight:600}
button,input,select{font-family:inherit;color:inherit;min-width:0;max-width:100%}
button,input[type=url],select,input[type=number]{background:#fff;border:1px solid #d8daea;
  border-radius:10px;padding:9px 10px;min-height:38px}
input[type=url]{width:100%;margin-top:6px;font-size:14px;font-weight:400}
button,select{cursor:pointer}
button:hover:not(:disabled){background:#eeeaff;border-color:#9084ff}
button:disabled{opacity:.48;cursor:not-allowed}
#fetch,#start{background:#5942d7;color:white;border-color:transparent}
#fetch:hover,#start:hover:not(:disabled){background:#432eb9}
#stop{color:#a13147}
:focus-visible{outline:3px solid #9c95fe;outline-offset:2px}
.row,.local summary,.mode{display:flex;gap:7px;align-items:center}
.row button,.mode select{flex:1}
.local{color:#504b74}
.local input[type=file]{display:block;margin:6px 0}
.mode{border-top:1px solid #e6e5ef;padding-top:12px;gap:16px}
output,aside{padding:11px 12px;background:#f3f2fc;border-radius:12px;overflow-wrap:anywhere;
 white-space:pre-line;font-size:13px;color:#414064}
output[data-ready]{background:#e9f8f3;color:#16574a}
output[data-ready]::first-line{font-size:15px;font-weight:700}
aside{background:#fff4dc;color:#724816}
small{font-size:12px;color:#575b72}
progress{width:100%;accent-color:#5942d7;height:10px}
#delay{width:85px;float:right;min-height:30px;padding:5px 8px}
#controls{grid-template-columns:minmax(0,1fr)}
#controls label{line-height:30px}
#controls .row button{flex:auto;padding:7px 6px}
@media(max-width:420px){.shell{max-height:72dvh}}
@media(forced-colors:active){button{border:1px solid ButtonText}}
</style>
<details class="shell" open>
  <summary><span class="brand"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="6" y="5" width="15" height="16" rx="3"/><path d="M3 16V5q0-3 3-3h10M10 13l3 3 5-6"/></svg></span>Quizlet Toolkit</summary>
  <main>
    <label>Flashcard set<input type="url" placeholder="Paste a Quizlet set link" autocomplete="off"></label>
    <button id="fetch">Use this test’s set</button>
    <button hidden id="live">Open the set in a new tab</button>
    <details class="local"><summary>Import a local file</summary>
      <label>TSV or CSV<input type="file" accept=".csv,.tsv,.txt"></label>
      <div class="row"><select aria-label="Delimiter"><option>Tab</option><option>Comma</option><option>Semicolon</option></select>
        <label><input type="checkbox"> Header row</label></div>
    </details>
    <output aria-live="polite">Choose a set to highlight matches. A temporary tab closes once all cards load.</output>
    <div class="row"><button id="scan">Scan again</button><button id="clear">Clear highlights</button></div>
    <label class="mode">Mode<select id="mode"><option value="highlight">Highlight Only</option><option value="auto">Auto Select</option></select></label>
    <section id="controls" hidden>
      <label>Delay between picks (ms)<input id="delay" type="number" required min="150" max="10000" value="500"></label>
      <small>Auto Select changes your practice answers. You control the last question, which may finish the test.</small>
      <div class="row"><button id="start" disabled>Start Auto Select</button><button id="pause" disabled>Pause</button><button id="stop" disabled>Stop</button></div>
      <progress max="1" value="0" aria-label="Questions processed"></progress>
      <small id="status" role="status">Scan a set to begin.</small>
    </section>
    <aside hidden id="long">Over 100 questions? Take 10–20 minutes to review your answers before submitting.</aside>
    <small>Personal practice only. You submit the test yourself.</small>
  </main>
</details>`;
