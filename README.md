# Normal One – Math 3 Exam Studio

Ready-to-publish English-language exam website. Open `index.html` in Chrome or publish the entire folder using GitHub Pages. No server or account is necessary; MathJax is bundled so equations work offline.

## Two independent exam parts

Choose your subject on the dashboard before selecting an original exam paper:

- **Part 1 — Differential Equations & Laplace:** 107 questions, spread across the five original exam papers.
- **Part 2 — Several Variables:** 95 questions, spread across those same five papers.

Every original paper can now be taken as two independent exams. Each part has its own timer, saved answers and results. An archived combined-paper attempt from an older website version remains accessible in a separate section if the browser already has one saved. The questions/answers themselves have not been re-written during this organizational update.

## Exam controls

- **Set your own timer:** choose hours (0–9999), minutes (0–59), and seconds (0–59), with a minimum of 1 second. The default is 3 hours. Or check **No time limit** to study without a countdown.
- **Change timer while solving:** select **Change timer** to reset the remaining countdown (or to switch to untimed mode). Your answers remain saved.
- **Questions per page:** enter any whole number between 1 and the size of that exam, or choose **Show all**. Use the previous/next page buttons or the question navigator to move around the paper.
- **Copy question:** press **Copy question** beside any question to copy the question text together with its displayed A–D choices, including LaTeX notation for equations. Copy buttons are also available in results.
- **Save progress:** answers and timer settings are stored in the browser's local storage. A timed exam automatically submits when its timer expires. An untimed exam only submits when the person chooses **Submit exam**.
- **Grade after submission:** see overall score, correct/wrong/unanswered counts, the original options, and explanations.

## Exam papers

The 2026 Electrical variants are consolidated because they overlap with shuffled answer orders. The archive contains the nine original PDF source documents for reference. The separate handwritten Several Variables solution paper is included for reference but not auto-graded.

## Deploy with GitHub Pages

1. Extract the ZIP and upload its contents to a GitHub repository (preserve the `assets/` and `sources/` folders).
2. In repository **Settings → Pages**, select **Deploy from a branch**, then the main branch and `/ (root)`.
3. Open the published `github.io` address.

The site also works by opening `index.html` on your computer. Clipboard support varies by browser when using `file://`; hosting on HTTPS with GitHub Pages gives the Copy Question button the best compatibility.

## Notes

- Each browser/device keeps its own attempts. Clearing browser storage resets progress.
- Changing the timer after an exam begins sets a new **remaining time**, rather than changing the original start time.
- The questions and answer keys are maintained in `questions.js`; layout and behavior are in `app.js` and `style.css`.
