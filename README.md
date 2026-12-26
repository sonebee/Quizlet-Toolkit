# Quizlet Toolkit

[![License MIT](https://img.shields.io/badge/License-MIT-green.svg)](LICENSE)

Review multiple-choice practice questions with your own flashcards. The toolkit matches terms and definitions in either direction and highlights a choice only when the match is unique.

**[Install the English userscript](https://raw.githubusercontent.com/sonebee/Quizlet-Toolkit/main/quizlet-toolkit.user.js)** · [View source](src) · [Changelog](CHANGELOG.md)

<img align="right" width="280" alt="English practice panel with example coverage statistics and optional Auto Select controls" src="docs/panel.png">

## Get started

1. Install [Tampermonkey](https://www.tampermonkey.net/) and enable userscripts in your browser.
2. Open the install link above, review the script and select **Install**. If the browser displays code, copy it into a new Tampermonkey script and save. Disable any older local copy to avoid duplicate panels.
3. Open a Quizlet **Test** for personal practice. Choose multiple choice and start the practice session.
4. Click **Use this test’s set** or paste the full Quizlet flashcard URL for the same set. A temporary tab loads the cards and closes when the count matches.
5. Review the highlighted choices. Select the panel title to collapse it, or **Clear highlights** to remove the marks.

Use only sets you have permission to access. This independent project is for personal study. Do not use it on graded, supervised or restricted assessments.

## Choose a mode

**Highlight Only** is the default. It leaves every answer untouched.

**Auto Select** is optional. Set a delay from 150 to 10,000 ms and press **Start Auto Select**. Keep the test visible. Pause, resume or stop at any time. Stopping leaves existing answers in place.

The toolkit skips previously answered questions, ambiguous matches, missing matches and unsupported items. It checks the selection and answer counter after each action. If it cannot verify them, it stops. It leaves the last question and the final unanswered item for you. Selecting that item yourself may finish the session. The script never clicks Submit.

> **Over 100 questions?** Take 10–20 minutes to review your answers before submitting. This is a study suggestion, not a platform rule or an enforced timer.

<br clear="right">

## Understanding the results

Coverage is the fraction of detected questions with a single matching choice. It does not measure accuracy or predict your score. Check the total against the number shown by Quizlet. The panel lists skipped items in page order. The screenshot shows example data.

- **Missing cards** — If the first page contains only some of the cards, use **Open the set in a new tab**. Sign in through Quizlet if required. The toolkit stops when it cannot verify the full set.
- **Wrong set** — Check the numeric ID. Short links and links to another set are unsupported.
- **No matches** — Check punctuation, pronunciation text and meaningful parentheses. Images and audio alone are unsupported.
- **No panel** — Finish test setup. Check that just one copy of Quizlet Toolkit is enabled in Tampermonkey, then refresh the test page. The panel hides during dialogs.
- **Page changed** — Use **Scan again**. If the selection count looks wrong, stop and review manually.

### Optional local import

Choose **Import a local file** for a UTF-8 TSV or CSV with one term and one definition per row. Choose the delimiter and tick **Header row** if applicable. Quote fields containing delimiters. Scan again after changing settings.

```csv
term,definition
triangle,a shape with three sides
hexagon,a shape with six sides
```

## Privacy and compatibility

The script runs with `@grant none` on Quizlet test and flashcard URLs so it can detect navigation into Test. The panel appears only on test pages. It reads the visible test and requests a same-origin set page through your browser session. Local files are processed in the page. The toolkit has no external analytics, remote answer service or persistent card store. Only load data you are comfortable making available in that page context.

The interface depends on Quizlet’s current HTML and can break when the site changes. The project is not affiliated with Quizlet. Updates are manual. Reopen the install link to review a newer version.

## Development

Use Node.js 24 and npm. Run `npm ci`, then `npm test` to build and run the synthetic regression suite. Run `npm run build` to regenerate `quizlet-toolkit.user.js` after changing `src/`. The build includes the Papa Parse license.

If reporting a bug, include the script version, browser and steps to reproduce with invented examples. Do not attach personal data, school materials, session tokens or private page captures.

## License

Copyright (c) 2026 sonebee. Quizlet Toolkit is available under the [MIT License](LICENSE).

The userscript includes both the project license and the separate MIT notice for Papa Parse. The project license grants no rights to study materials, Quizlet trademarks or other third-party content.
