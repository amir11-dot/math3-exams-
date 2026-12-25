# Normal One — Math 3 Exam Studio

An English-language Mathematics III exam website, ready for GitHub Pages or offline use. Open `index.html` in Chrome. MathJax is bundled locally so equations display even without an internet connection.

## Exam sections

The dashboard has three sections:

1. **Part 1 — Differential Equations & Laplace:** 107 questions across five original exam papers.
2. **Part 2 — Several Variables:** 95 questions across the same five papers.
3. **Full Exams:** 202 questions spread across five original full papers, containing both subjects.

The Full Exams section **reuses** the same question bank—it does not add repeated copies of the questions. Each full exam is one original paper (45, 44, 38, 36, or 39 questions, depending on paper). You do not have to answer all 202 questions in one attempt.

**Old progress is preserved:** full-paper exams use the original exam identifiers, so full-paper attempts saved by earlier website versions still appear when you open the Full Exams section in the same browser. Subject-only attempts have separate saved results and timers.

## Theme

- **Light Mode is the default** for first-time visitors.
- Use the **Light mode / Dark mode** button in the top-right to switch instantly. This works on the dashboard, in an exam, and on the results screen.
- Your preferred mode is saved in the browser and is restored on later visits.

## Exam controls

- **Custom timer:** choose hours (0–9999), minutes (0–59), seconds (0–59), with at least 1 second, or select **No time limit**. The starting default is 3 hours.
- **Change timer while solving** to set a new remaining time, without losing answers.
- **Questions per page:** select any integer from 1 to the question count of the chosen paper, or **Show all**.
- **Copy question** copies its text and A–D answer choices, including underlying math notation. This works in the questions and results views (clipboard access is most reliable over HTTPS).
- **Save and resume:** all answers are stored in your browser's local storage. Timed exams auto-submit on time expiration.
- **Submit and review:** receive the score, correct/wrong/unanswered breakdown, and explanations after submitting.

## Source papers

The 2026 Electrical variants were consolidated because they overlap with shuffled answer orders. The original nine PDFs are in `sources/` for reference. The handwritten Several Variables solution paper is reference-only and not auto-graded. Earlier independently checked question keys are preserved unchanged by this UI update.

## Publish with GitHub Pages

1. Extract the ZIP.
2. Upload **the contents** of the extracted folder to your GitHub repository, keeping `index.html`, `app.js`, `questions.js`, `sources.js`, `style.css`, `assets/`, and `sources/` in their respective positions.
3. In GitHub **Settings → Pages**, choose **Deploy from a branch → main → / (root)**.
4. Open the generated `github.io` address.

If you already have Normal One on GitHub, replace the website files with the new versions rather than creating a second site. Don't remove the `assets/` folder: it contains the offline MathJax library.

## Storage notes

- Progress and theme preferences are local to each browser/device, not synced across devices.
- Clearing browser site data resets saved attempts and theme choice.
- The newest update changes dashboard organization, visual styles and the theme toggle; it does **not** revise original source PDF files or question-answer data.
