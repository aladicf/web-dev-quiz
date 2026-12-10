# Web Developer Quiz

An Astro quiz site for learning and testing web development knowledge: JavaScript, TypeScript, React, TanStack Query, Next.js, headless CMS/Payload, HTML/CSS, accessibility, performance/SEO, authentication, Git, CI/CD and deployment (including Docker basics), testing, software design and architecture, web platform basics (HTTP, security, storage), Node.js and back-end API design, and databases and SQL.

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:4321.

Checks (Node 22.18 or newer, which runs TypeScript directly):

```bash
pnpm test             # review schedule and answer-position logic (node --test)
pnpm lint:questions   # question data: empty fields, broken `code`/**bold** markup, missing docs links, giveaway option lengths
pnpm check            # types (astro check)
```

## Hosting

It is a fully static site (`pnpm build` writes `dist/`), so any static host works. On Railway, static sites are served from its CDN for free and Astro is detected with no configuration.

## How it works

- **Topics page** (`/`): resume an unfinished run, start a review of questions that are due, see your stats and your three weakest topics (at least 5 answers and under 90% right, each with a "Practice 10" link), or build a quiz from topics, a question count and a filter (any / never answered / last answered wrong). The builder row sits above the topic grid and stays pinned to the top while you scroll on wider screens. Each topic card links to its quiz and its flashcards. Mixed quizzes pick never-answered questions first, then ones you got wrong, then ones you got right, and last of all ones you ticked "I know this" on the flashcards page.
- **Spaced repetition**: a question you get wrong, or get right but mark as a guess, is due for review 1 day later. Getting it right (not guessed) on or after the due day moves it to 3 days, then 7 days; passing the 7-day review ends the short schedule. A wrong answer or a guess at any point starts it again at 1 day. Questions you know come back for a quick check 30 days after your latest sure answer, so mastered material does not quietly fade. The schedule is worked out from your saved answers, so there is nothing extra to store.
- **Quiz** (`/quiz`): questions and answer options are shuffled. Within a run the correct answers are spread evenly over A–D, and a question never shows its correct answer in the same position as the last time you saw it. After each answer you see why your choice was wrong or right, the correct answer, a deeper explanation with a "Read more" link to official docs (MDN, react.dev, nextjs.org, OWASP and so on), and why the other options are wrong.
  - **I guessed this one**: after a right answer you can mark it as a guess (button or `G`). It still counts toward the run's score, but not as mastered, and it comes back for review the next day.
  - Move freely with Previous / Next (or Skip), or jump to any question from the overview grid, which marks each one correct, wrong or not answered.
  - Every quiz is a saved **run**. The URL becomes `/quiz?run=<id>`, so reloading or coming back later resumes it with the same order and answers.
  - Finishing with unanswered questions asks first. Unanswered questions count as wrong. The pass mark is 70%.
  - Results show your score, pass/fail, time, comparison with your previous attempt and your average, a per-topic breakdown, and every missed question with the right answer. From there you can step through your answers with explanations, retry only the missed ones, or retake.
  - **Think first** (a toggle above the questions, remembered in this browser) hides the options of each new question behind a "Show options" button, so you come up with an answer before you see the choices.
  - Keys: `1`–`4` / `A`–`D` answer, `←` / `→` move, `Enter` goes to the next question (or shows the options in Think first mode), `G` marks a right answer as a guess.
  - URL options: `?t=react-hooks&t=nextjs` (topics), `&count=10|20|30|all`, `&mode=unseen|missed|due` (only never-answered and not marked known / last-answered-wrong / due for review), `?ids=a,b,c&title=...` (specific questions), `?run=<id>` (open a saved run).
- **History** (`/history`): pass rate, answer accuracy, questions answered and mastered, how many are due for review, a score-per-run chart, every finished run (open it to review), unfinished runs to resume, accuracy by topic, your most missed questions, and a filterable question bank (never answered / wrong / right) you can practice from.
- **Flashcards** (`/flashcards`): every quiz question with its answer and explanation, plus open questions with model answers. Search, filter by topic (`?topic=<slug>`), open all at once, and tick "I know this" to hide cards you have learned. A ticked quiz question counts as mastered until you answer it in a quiz (then your latest quiz answer decides), and mixed quizzes pick it less often.
- Everything is stored in this browser's `localStorage` only (keys `interview-quiz:runs:v1`, `interview-quiz:flashcards:v1` and `web-developer-quiz:think-first`; the old names are kept so saved progress is not lost). Clearing site data or switching browsers starts you over; the "Clear history" section on `/history` (also linked from the home page stats) clears quiz history, flashcard ticks, or both. Single runs can be deleted from their row.
- **Design**: one dark theme, defined as tokens (colors, spacing, radii) at the top of `src/styles/global.css`, which also holds the shared buttons (`.btn`, `.btn-primary`, `.btn-ghost`, `.btn-danger`, `.btn-sm`), form controls (`.input`, `.select`, `.checkbox`, `.switch`), panels, stat tiles, tables and meters. Pages should use these classes rather than browser-default controls.
- **Long lists**: the flashcards page renders every card into the HTML and uses `content-visibility: auto`, so the browser skips layout and painting for cards that are off screen. There is no JavaScript virtualization, on purpose: it would break Ctrl+F and screen-reader navigation through the list. The quiz page also ships every question (about 3.8 MB of HTML in dev, mostly highlighted code) and shows only the ones in the current run. Revisit this if the question bank grows well past ~500 questions or the pages feel slow on a phone: the fix would be to load question data as JSON and render only the run's questions.

## Adding questions

Questions live in `src/data/topics/*.ts`, one file per topic, typed by `src/data/types.ts`. Each option has a `why`, and each question needs a `docs: { title, url }` link to official documentation; `answer` is the index of the correct option (it is shuffled at runtime, so put it anywhere). Prefer questions about what a concept is and why it matters over "what does this code print"; put code in `example`. Keep the options about the same length, because the correct one being the longest is a giveaway. Text supports `` `code` `` and `**bold**`. A new topic file must be added to `src/data/index.ts`, which also fails loudly on duplicate IDs or a bad `answer` index. Run `pnpm lint:questions` after editing.
