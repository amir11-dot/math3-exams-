# Normal One — Engineering Exam Studio (Six Courses)

A static, offline-capable website designed for GitHub Pages, with **Light Mode by default**. Open `index.html` directly in Chrome. No sign-in, build step, database, vendor folder, or server is required. Host it via GitHub Pages by uploading **the extracted folder contents** and configuring deployment from the repository root.

## Included courses

1. Mathematics III — original, previously prepared Math 3 Exam Studio (`math3/index.html`): **202 previously digitized questions** in Differential, Several Variables, and Full Exams across five exam papers.
2. Electric Circuits I — **26 newly checked** digital questions; **9 original exam PDFs** plus 2 solution/reference PDFs.
3. Electronics I — **16 newly checked** digital questions; **17 original exam PDFs** plus 4 reference PDFs.
4. Electrical Materials — **61 newly checked** digital questions; **2 original exam PDFs** plus 3 reference PDFs.
5. Thermodynamics & Fluids — **14 newly checked** digital questions; **4 original exam PDFs**.
6. Energy Issues — **19 newly checked** digital questions; **4 original exam PDFs**.

**Total: 338 digital questions including the legacy Math 3 set; 36 new original-paper PDFs + 9 reference/solution PDFs (one byte-identical duplicate excluded).** The Math 3 subsite contains its own nine original/reference PDFs. It links back to the all-courses page. The homepage counts 41 original exam sets including the five Math 3 interactive papers.

## Important answer-key policy

- **New digital practice (136 questions)**: every included keyed choice was independently evaluated against the problem statement and basic mathematics or engineering principles; the key is **not copied from handwritten circles, ticks, or answer sheets**. Explanations are included after submission. This is an editorial checked *extract*, not the entirety of all pages in the supplied exams. Where an original scan contains duplicate valid choices, a wrong numerical option set, unreadable figures, or missing information, the question is **excluded from automated grading** rather than guessed. Minor statement/option clarifications are sometimes made for single-answer fairness; check the linked original.
- **Math 3 (202 questions)**: retained unmodified from the previously supplied Normal One version, including its prior keys. This update does not constitute a fresh item-by-item re-audit of Math 3.
- **Original PDF final papers (36)**: every distinct paper is available in a timed **ungRADED** workspace with an editable MCQ answer sheet and notes. Because most of these uploads are scanned and contain diagrams or written responses, the website **does not claim to know all correct answers**. No handwritten answer is assumed correct. You can save, submit, export, and manually review these attempts.
- **References and solutions (9)**: accessible in a separate Reference files tab, never added as second copies of the same examination attempt. The uploaded “Final 2025 Answer Key.pdf” is identical to “Final 2025 Answer Key (1).pdf”: only one copy was retained. Within Math 3, previously consolidated 2026 option-shuffled models remain consolidated.
- **Near-duplicates**: Exact file duplicates and identifiable answer/solution versions were separated. Image-only papers from different scans were not proven question-identical exhaustively; therefore no additional scanned exams have been removed merely because they share a year or department. This avoids accidentally losing distinct exam content.

## Website features

- Six separate subject areas, plus Math 3's differential/several/full sections.
- Light Mode default, user toggle to Dark Mode; preference saved in local browser storage.
- User-configurable timer (hours, minutes, seconds) or untimed, with automatic submission upon expiration.
- Copy individual digital questions and their options; copy final review or paper answers.
- Choose 1, 5, 10, 20, all, or **custom** questions per page.
- Select, clear and mark answers; navigate directly to a question; browser-autosaved attempts.
- Show grades **only** for independently keyed digital questions; post-submit breakdown of correct/wrong/unanswered and explanation for each digital question.
- Open original PDFs in separate tabs; browser-embedded PDF viewer plus a textual answer sheet and freeform notes for paper practice.
- Retake exams and keep separate attempts for every digital set and paper, as well as preserve legacy Math 3 attempts in the Math 3 subsite.

## Reference / audit files

- `VERIFIED_ANSWER_AUDIT.csv`: review table for **136 new** keyed questions; includes source title, source question number, correct answer text and explanation.
- `SOURCE_INDEX.csv`: all distinct PDF sources and their classification.
- `data.js`: original-web-course question dataset and PDF metadata.
- `library/sources/`: preserved original files (with Arabic filenames normalized **only for filesystem safety**, while displaying their original names in the website).
- `math3/`: complete previous Math 3 website, including its independent math question bank and PDF sources.

## Publish to GitHub Pages

1. Extract `Normal_One_All_Courses_GitHub_Ready.zip`.
2. Upload the **contents of `Normal_One_All_Courses`**, not the ZIP itself, to your repo root; include `index.html`, `app.js`, `style.css`, `data.js`, the `library` folder, and `math3` folder.
3. In your repo, go to Settings → Pages → Deploy from branch → `main` / `(root)` → Save.
4. Open the displayed GitHub Pages URL after Pages is enabled.

The site runs locally and on static hosting. PDFs may display differently depending on the browser; an **Open PDF** link is always present. Since localStorage is per browser and site URL, moving between `file://` and GitHub Pages does not automatically transfer previously saved exam attempts. Legacy Math 3 attempts on the same domain remain readable by the preserved Math 3 app.
