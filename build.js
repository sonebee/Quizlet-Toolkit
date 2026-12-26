import { build } from 'esbuild';
import { readFileSync } from 'node:fs';
const { version, author, license } = JSON.parse(readFileSync('package.json', 'utf8'));
const notices = ['LICENSE', 'node_modules/papaparse/LICENSE']
  .map(path => '/*\n' + readFileSync(path, 'utf8').trimEnd() + '\n*/');

await build({
  footer: { js: notices.join('\n') },
  entryPoints: ['src/ui.js'], bundle: true, outfile: 'quizlet-toolkit.user.js',
  banner: { js: `// ==UserScript==
// @name         Quizlet Toolkit
// @namespace    https://github.com/sonebee/Quizlet-Toolkit
// @version      ${version}
// @author       ${author}
// @license      ${license}
// @description  Review personal practice questions against your own flashcards.
// @homepageURL  https://github.com/sonebee/Quizlet-Toolkit
// @downloadURL  none
// @updateURL    none
// @match        https://quizlet.com/*/test*
// @match        https://quizlet.com/*/flash-cards*
// @match        https://quizlet.com/*-flash-cards*
// @grant        none
// @noframes
// @run-at       document-idle
// ==/UserScript==` },
});
