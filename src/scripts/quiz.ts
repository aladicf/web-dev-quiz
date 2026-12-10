import {
  PASS_MARK,
  type Run,
  formatDate,
  formatDuration,
  getRun,
  isDue,
  loadKnown,
  loadRuns,
  newRunId,
  questionStatuses,
  saveRun,
  scoreRun,
} from './store';
import { lastAnswerPositions, optionOrders, shuffle } from './option-order';

type View = 'quiz' | 'review' | 'results';

const KEYS = ['A', 'B', 'C', 'D', 'E', 'F'];
const DEFAULT_MIXED_COUNT = 20;
const THINK_FIRST_KEY = 'web-developer-quiz:think-first';

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const root = $('quiz');
const topicTitles: Record<string, string> = JSON.parse(root.dataset.topicTitles ?? '{}');
const articleById = new Map(
  [...document.querySelectorAll<HTMLElement>('article.question')].map((a) => [a.dataset.id!, a]),
);
const params = new URLSearchParams(location.search);
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const scrollBehavior: ScrollBehavior = reduceMotion ? 'auto' : 'smooth';

// ---------------------------------------------------------------------------
// Creating or loading a run
// ---------------------------------------------------------------------------

/** Builds a new run from the URL, saves it and switches the URL to ?run=<id>. */
function createRun(): { run?: Run; emptyMessage: string } {
  const runs = loadRuns();
  const statuses = questionStatuses(runs);
  const known = loadKnown();
  const ids = params.get('ids');
  const mode = params.get('mode');
  const selected = params.getAll('t').filter((slug) => slug in topicTitles);

  let pool: string[];
  let title: string;
  if (ids) {
    pool = [...new Set(ids.split(','))].filter((id) => articleById.has(id));
    title = params.get('title') || 'Selected questions';
  } else {
    pool = [...articleById.keys()].filter(
      (id) => !selected.length || selected.includes(articleById.get(id)!.dataset.topic!),
    );
    if (mode === 'missed') pool = pool.filter((id) => statuses.get(id)?.lastCorrect === false);
    if (mode === 'unseen') pool = pool.filter((id) => !statuses.has(id) && !known.has(id));
    if (mode === 'due') pool = pool.filter((id) => isDue(statuses.get(id)));
    const scope =
      selected.length === 1 ? topicTitles[selected[0]] : selected.length > 1 ? `${selected.length} topics` : 'all topics';
    title =
      mode === 'missed'
        ? `Missed questions (${scope})`
        : mode === 'unseen'
          ? `New questions (${scope})`
          : mode === 'due'
            ? `Due for review (${scope})`
            : selected.length === 1
            ? scope
            : `Mixed quiz (${scope})`;
  }

  const countParam = params.get('count');
  const requested = Number(countParam);
  const count =
    countParam === 'all'
      ? pool.length
      : requested > 0
        ? requested
        : ids || mode || selected.length
          ? pool.length
          : DEFAULT_MIXED_COUNT;

  // When only some of the pool fits, prefer questions never answered, then ones last answered wrong (or
  // guessed), then ones last answered right, and last of all ones ticked "I know this" on the flashcards page.
  const priority = (id: string) => {
    const s = statuses.get(id);
    if (s && (!s.lastCorrect || s.lastGuessed)) return 1;
    if (known.has(id)) return 3;
    return s ? 2 : 0;
  };
  const chosen = shuffle(pool)
    .sort((a, b) => priority(a) - priority(b))
    .slice(0, count);

  if (chosen.length === 0) {
    return {
      emptyMessage:
        mode === 'missed'
          ? 'You have no missed questions here right now. Nice work.'
          : mode === 'unseen'
            ? 'You have answered (or marked as known) every question here. Try missed questions or a mixed quiz.'
            : mode === 'due'
              ? 'Nothing is due for review right now. Questions you get wrong or guess come back after 1, 3 and 7 days, and ones you know after 30 days.'
              : 'No questions match that selection.',
    };
  }

  const questionIds = shuffle(chosen);
  const answerIndex = (id: string) => {
    const article = articleById.get(id);
    return article ? Number(article.dataset.answer) : undefined;
  };
  const orders = optionOrders(
    questionIds.map((id) => ({
      id,
      optionCount: articleById.get(id)!.querySelectorAll('.option').length,
      answer: answerIndex(id)!,
    })),
    lastAnswerPositions(runs, answerIndex),
  );

  const now = Date.now();
  const run: Run = {
    id: newRunId(),
    title,
    query: location.search,
    startedAt: now,
    updatedAt: now,
    questionIds,
    optionOrder: orders,
    answers: {},
    current: 0,
  };
  saveRun(run);
  history.replaceState(null, '', `/quiz?run=${run.id}`);
  return { run, emptyMessage: '' };
}

const runParam = params.get('run');
const { run, emptyMessage } = runParam
  ? {
      run: getRun(runParam),
      emptyMessage: 'That quiz run was not found. It may have been deleted, or it was saved in a different browser.',
    }
  : createRun();

const deckIds = run ? run.questionIds.filter((id) => articleById.has(id)) : [];
const deck = deckIds.map((id) => articleById.get(id)!);

if (!run || deck.length === 0) {
  $('empty-message').textContent = emptyMessage || 'This run has no questions.';
  $('empty').hidden = false;
} else {
  start(run);
}

// ---------------------------------------------------------------------------
// The player
// ---------------------------------------------------------------------------

function start(run: Run) {
  let view: View = 'quiz';
  let current = Math.min(Math.max(run.current, 0), deck.length - 1);

  const player = $('player');
  const prevButton = $<HTMLButtonElement>('prev');
  const nextButton = $<HTMLButtonElement>('next');
  const finishButton = $<HTMLButtonElement>('finish');
  const toResultsButton = $<HTMLButtonElement>('to-results');
  const dialog = $<HTMLDialogElement>('finish-dialog');

  const thinkFirstBox = $<HTMLInputElement>('think-first');
  const isAnswered = (i: number) => deckIds[i] in run.answers;
  const optionButtons = (article: HTMLElement) => [...article.querySelectorAll<HTMLButtonElement>('.option')];
  const buttonFor = (article: HTMLElement, index: number) =>
    optionButtons(article).find((b) => Number(b.dataset.index) === index)!;
  const keyOf = (button: HTMLButtonElement) => button.querySelector('.option-key')!.textContent;

  // Show options in the run's saved order, labelled A, B, C...
  deck.forEach((article, i) => {
    const group = article.querySelector('.options')!;
    const buttons = optionButtons(article);
    const order = run.optionOrder[deckIds[i]]?.filter((n) => n < buttons.length) ?? [];
    const ordered = order.length === buttons.length ? order.map((n) => buttons[n]) : buttons;
    ordered.forEach((button, position) => {
      button.querySelector('.option-key')!.textContent = KEYS[position];
      group.append(button);
    });
  });

  // --- "I guessed": a correct answer can be marked as a guess --------------------------------------

  const guessToggle = (article: HTMLElement) => article.querySelector<HTMLButtonElement>('.guess-toggle')!;

  function syncGuess(article: HTMLElement) {
    const saved = run.answers[article.dataset.id!];
    article.querySelector<HTMLElement>('.guess')!.hidden = !saved?.correct;
    const toggle = guessToggle(article);
    toggle.setAttribute('aria-pressed', String(!!saved?.guessed));
    toggle.disabled = !!run.finishedAt;
  }

  function toggleGuess(article: HTMLElement) {
    const saved = run.answers[article.dataset.id!];
    if (!saved?.correct || run.finishedAt) return;
    saved.guessed = !saved.guessed;
    saveRun(run);
    syncGuess(article);
  }

  function label(reason: HTMLElement, text: string, kind: 'correct' | 'wrong' | null) {
    const labelEl = reason.querySelector<HTMLElement>('.reason-label')!;
    labelEl.textContent = text;
    labelEl.hidden = text === '';
    reason.classList.toggle('is-correct', kind === 'correct');
    reason.classList.toggle('is-wrong', kind === 'wrong');
  }

  /** Marks the options and arranges the explanations. `choice` is null for a question that was skipped. */
  function renderAnswered(article: HTMLElement, choice: number | null) {
    if (article.dataset.answered) return;
    article.dataset.answered = 'true';

    const correctIndex = Number(article.dataset.answer);
    const isCorrect = choice === correctIndex;
    const chosen = choice === null ? null : buttonFor(article, choice);
    const correctButton = buttonFor(article, correctIndex);

    for (const button of optionButtons(article)) {
      const status = button.querySelector('.option-status')!;
      button.setAttribute('aria-disabled', 'true');
      if (button === correctButton) {
        button.classList.add('is-correct');
        status.textContent = isCorrect ? ' (your answer, correct)' : ' (correct answer)';
      } else if (button === chosen) {
        button.classList.add('is-wrong');
        status.textContent = ' (your answer, incorrect)';
      } else {
        button.classList.add('is-dimmed');
      }
    }

    const feedback = article.querySelector<HTMLElement>('.feedback')!;
    const verdict = feedback.querySelector<HTMLElement>('.verdict')!;
    const reasonsBox = feedback.querySelector('.reasons')!;
    const reasons = [...feedback.querySelectorAll<HTMLElement>('.reason')];
    const reasonFor = (index: number) => reasons.find((r) => Number(r.dataset.index) === index)!;
    const correctKey = keyOf(correctButton);

    if (chosen === null) {
      verdict.textContent = `Not answered. The correct answer is ${correctKey}.`;
      verdict.classList.add('is-skipped');
      label(reasonFor(correctIndex), `Correct answer (${correctKey}): why it is right`, 'correct');
      reasonsBox.append(reasonFor(correctIndex));
    } else if (isCorrect) {
      verdict.textContent = 'Correct!';
      verdict.classList.add('is-correct');
      label(reasonFor(correctIndex), `Your answer (${correctKey}): why it is right`, 'correct');
      reasonsBox.append(reasonFor(correctIndex));
    } else {
      verdict.textContent = `Not quite. The correct answer is ${correctKey}.`;
      verdict.classList.add('is-wrong');
      label(reasonFor(choice!), `Your answer (${keyOf(chosen)}): why it is wrong`, 'wrong');
      label(reasonFor(correctIndex), `Correct answer (${correctKey}): why it is right`, 'correct');
      reasonsBox.append(reasonFor(choice!), reasonFor(correctIndex));
    }

    const others = reasons.filter((r) => {
      const index = Number(r.dataset.index);
      return index !== correctIndex && index !== choice;
    });
    others.forEach((r) => label(r, '', null));
    feedback.querySelector('.others-list')!.append(...others);
    feedback.querySelector<HTMLElement>('.others')!.hidden = others.length === 0;
    feedback.hidden = false;
  }

  // Restore answers already given in this run (after a reload, or when reopening it from history).
  deck.forEach((article, i) => {
    const saved = run.answers[deckIds[i]];
    if (saved && buttonFor(article, saved.choice)) {
      renderAnswered(article, saved.choice);
      syncGuess(article);
    }
  });

  // --- Overview grid -------------------------------------------------------

  const overviewButtons = deck.map((_, i) => {
    const li = document.createElement('li');
    const button = document.createElement('button');
    button.type = 'button';
    button.addEventListener('click', () => show(i, true));
    li.append(button);
    $('overview-grid').append(li);
    return button;
  });

  function updateOverview() {
    let correct = 0;
    let wrong = 0;
    overviewButtons.forEach((button, i) => {
      const answer = run.answers[deckIds[i]];
      const state = !answer ? 'not answered' : answer.correct ? 'correct' : 'wrong';
      if (answer?.correct) correct++;
      else if (answer) wrong++;
      button.className = answer ? `state-${answer.correct ? 'correct' : 'wrong'}` : '';
      button.textContent = `${i + 1}${answer ? (answer.correct ? ' ✓' : ' ✗') : ''}`;
      button.setAttribute('aria-label', `Question ${i + 1}, ${state}`);
      if (i === current) button.setAttribute('aria-current', 'step');
      else button.removeAttribute('aria-current');
    });
    const unanswered = deck.length - correct - wrong;
    $('overview-summary').textContent = `Overview: ${correct} correct, ${wrong} wrong, ${unanswered} not answered`;
  }

  // --- Header and navigation ------------------------------------------------

  function updateChrome() {
    const answered = deck.filter((_, i) => isAnswered(i)).length;
    const correct = deckIds.filter((id) => run.answers[id]?.correct).length;
    const last = current === deck.length - 1;

    $('quiz-title').textContent = view === 'review' ? `Reviewing: ${run.title}` : run.title;
    $('quiz-position').textContent = `Question ${current + 1} of ${deck.length}`;
    $('quiz-score').textContent = `${correct} correct · ${answered} of ${deck.length} answered`;
    $('progress-fill').style.setProperty('--fill', String(answered / deck.length));
    const progress = $('progress');
    progress.setAttribute('aria-valuemax', String(deck.length));
    progress.setAttribute('aria-valuenow', String(answered));

    prevButton.disabled = current === 0;
    nextButton.hidden = last;
    nextButton.textContent = view === 'quiz' && !isAnswered(current) ? 'Skip →' : 'Next →';
    nextButton.classList.toggle('btn-primary', view === 'review' || isAnswered(current));
    finishButton.hidden = view !== 'quiz';
    finishButton.classList.toggle('btn-primary', answered === deck.length || (last && isAnswered(current)));
    toResultsButton.hidden = view !== 'review';
    updateOverview();
  }

  function show(index: number, moveFocus: boolean) {
    deck[current].hidden = true;
    current = index;
    const article = deck[current];
    if (view === 'review') renderAnswered(article, null); // no-op if it was answered
    article.hidden = false;
    if (view === 'quiz') {
      run.current = current;
      saveRun(run);
    }
    updateChrome();
    window.scrollTo({ top: 0, behavior: scrollBehavior });
    if (moveFocus) article.querySelector<HTMLElement>('.question-prompt')!.focus({ preventScroll: true });
  }

  // --- Think first: hide the options of an unanswered question until the user asks for them ---------

  const optionsHidden = (article: HTMLElement) =>
    thinkFirstBox.checked && view === 'quiz' && !article.dataset.answered && !article.dataset.revealed;

  function revealOptions(article: HTMLElement) {
    article.dataset.revealed = 'true';
    optionButtons(article)[0]?.focus();
  }

  try {
    thinkFirstBox.checked = localStorage.getItem(THINK_FIRST_KEY) === 'on';
  } catch {
    // Storage blocked: the toggle still works for this page.
  }
  root.classList.toggle('think-first', thinkFirstBox.checked);
  thinkFirstBox.addEventListener('change', () => {
    root.classList.toggle('think-first', thinkFirstBox.checked);
    try {
      localStorage.setItem(THINK_FIRST_KEY, thinkFirstBox.checked ? 'on' : 'off');
    } catch {
      // Not persisted.
    }
  });

  function answer(article: HTMLElement, chosen: HTMLButtonElement) {
    if (view !== 'quiz' || article.dataset.answered) return;
    const id = article.dataset.id!;
    const choice = Number(chosen.dataset.index);
    renderAnswered(article, choice);
    run.answers[id] = { choice, correct: choice === Number(article.dataset.answer), at: Date.now() };
    saveRun(run);
    syncGuess(article);
    updateChrome();

    const feedback = article.querySelector<HTMLElement>('.feedback')!;
    feedback.focus({ preventScroll: true });
    feedback.scrollIntoView({ block: 'nearest', behavior: scrollBehavior });
  }

  function goNext() {
    if (current < deck.length - 1) show(current + 1, true);
    else if (view === 'quiz') requestFinish();
  }

  function requestFinish() {
    const unanswered = deck.filter((_, i) => !isAnswered(i)).length;
    if (unanswered === 0) return complete();
    $('finish-dialog-text').textContent =
      unanswered === 1
        ? '1 question is not answered yet. It will count as not correct.'
        : `${unanswered} questions are not answered yet. They will count as not correct.`;
    dialog.showModal();
  }

  function complete() {
    run.finishedAt = Date.now();
    run.current = 0;
    saveRun(run);
    deck.forEach((article) => { if (article.dataset.answered) syncGuess(article); });
    showResults();
  }

  function startReview(index: number) {
    view = 'review';
    $('results').hidden = true;
    player.hidden = false;
    show(index, true);
  }

  // --- Results ---------------------------------------------------------------

  function showResults() {
    view = 'results';
    player.hidden = true;
    deck[current].hidden = true;

    const score = scoreRun(run);
    const finishedAt = run.finishedAt ?? run.updatedAt;
    $('results-run').textContent = `${run.title} · ${formatDate(finishedAt)}`;
    $('results-score').textContent = `${score.correct} / ${score.total} (${score.percent}%)`;
    const badge = $('results-badge');
    badge.textContent = score.passed ? `Passed (${PASS_MARK}% needed)` : `Below the ${PASS_MARK}% pass mark`;
    badge.className = `pass-badge ${score.passed ? 'is-pass' : 'is-fail'}`;

    // Facts, including how this compares with earlier runs.
    const otherRuns = loadRuns().filter((r) => r.finishedAt && r.id !== run.id);
    const previousSame = otherRuns
      .filter((r) => r.query === run.query && r.finishedAt! < finishedAt)
      .sort((a, b) => b.finishedAt! - a.finishedAt!)[0];
    const facts = [
      `Answered ${score.answered} of ${score.total}` + (score.total > score.answered ? `, skipped ${score.total - score.answered}` : ''),
      `Time: ${formatDuration(finishedAt - run.startedAt)}`,
    ];
    const guessed = deckIds.filter((id) => run.answers[id]?.guessed).length;
    if (guessed) facts.push(`Marked as guesses: ${guessed} (they come back for review tomorrow)`);
    if (previousSame) facts.push(`Last time on this quiz: ${scoreRun(previousSame).percent}%`);
    if (otherRuns.length) {
      const avg = Math.round(otherRuns.reduce((sum, r) => sum + scoreRun(r).percent, 0) / otherRuns.length);
      facts.push(`Your average over ${otherRuns.length} other run${otherRuns.length === 1 ? '' : 's'}: ${avg}%`);
    }
    $('results-facts').replaceChildren(
      ...facts.map((text) => Object.assign(document.createElement('li'), { textContent: text })),
    );

    $('results-message').textContent =
      score.percent >= 90
        ? 'Excellent. You know these well. Review them on the flashcards page now and then to keep them fresh.'
        : score.passed
          ? 'Solid pass. Go through the misses below, then retry them.'
          : 'Below the pass mark for now. Review the missed questions carefully, then retry them until they stick.';

    // Per-topic breakdown.
    const byTopic = new Map<string, { correct: number; total: number }>();
    deck.forEach((article, i) => {
      const entry = byTopic.get(article.dataset.topic!) ?? { correct: 0, total: 0 };
      entry.total++;
      if (run.answers[deckIds[i]]?.correct) entry.correct++;
      byTopic.set(article.dataset.topic!, entry);
    });
    $('results-topics').replaceChildren(
      ...[...byTopic].map(([slug, { correct, total }]) => {
        const li = document.createElement('li');
        const name = Object.assign(document.createElement('span'), { textContent: topicTitles[slug] ?? slug });
        const value = Object.assign(document.createElement('strong'), { textContent: `${correct} / ${total}` });
        li.append(name, value);
        return li;
      }),
    );

    // Actions.
    const baseTitle = run.title.replace(/^Retry: /, '');
    const missedIds = deckIds.filter((id) => !run.answers[id]?.correct);
    const retryMissed = $<HTMLAnchorElement>('retry-missed');
    retryMissed.hidden = missedIds.length === 0;
    retryMissed.textContent = `Retry missed and skipped (${missedIds.length})`;
    retryMissed.href = `/quiz?ids=${missedIds.join(',')}&title=${encodeURIComponent(`Retry: ${baseTitle}`)}`;
    $<HTMLAnchorElement>('retake-same').href = `/quiz?ids=${deckIds.join(',')}&title=${encodeURIComponent(baseTitle)}`;
    const retakeNew = $<HTMLAnchorElement>('retake-new');
    retakeNew.hidden = !run.query || new URLSearchParams(run.query).has('ids');
    retakeNew.href = `/quiz${run.query}`;

    // Missed and skipped questions, each with a jump into review.
    const items = deckIds.flatMap((id, i) => {
      const saved = run.answers[id];
      if (saved?.correct) return [];
      const article = deck[i];
      const optionHtml = (index: number) =>
        article.querySelector(`.option[data-index="${index}"] .option-text`)?.innerHTML ?? '';
      const li = document.createElement('li');
      const prompt = Object.assign(document.createElement('p'), { className: 'missed-prompt' });
      prompt.innerHTML = article.querySelector('.question-prompt')!.innerHTML;
      const yours = Object.assign(document.createElement('p'), { className: 'missed-yours' });
      yours.innerHTML = saved ? `<strong>Your answer:</strong> ${optionHtml(saved.choice)}` : '<strong>Skipped</strong>';
      const correct = Object.assign(document.createElement('p'), { className: 'missed-correct' });
      correct.innerHTML = `<strong>Correct answer:</strong> ${optionHtml(Number(article.dataset.answer))}`;
      const review = Object.assign(document.createElement('button'), {
        type: 'button',
        className: 'btn',
        textContent: `Review question ${i + 1} with explanation`,
      });
      review.addEventListener('click', () => startReview(i));
      li.append(prompt, yours, correct, review);
      return [li];
    });
    $('missed-list').replaceChildren(...items);
    $('missed-review').hidden = items.length === 0;

    $('results').hidden = false;
    window.scrollTo({ top: 0 });
    $('results-title').focus();
  }

  // --- Events ---------------------------------------------------------------

  root.addEventListener('click', (event) => {
    const target = event.target as HTMLElement;
    const option = target.closest<HTMLButtonElement>('.option');
    if (option) answer(option.closest('article')!, option);
    const reveal = target.closest<HTMLButtonElement>('.reveal-options');
    if (reveal) revealOptions(reveal.closest('article')!);
    const guess = target.closest<HTMLButtonElement>('.guess-toggle');
    if (guess) toggleGuess(guess.closest('article')!);
  });
  prevButton.addEventListener('click', () => current > 0 && show(current - 1, true));
  nextButton.addEventListener('click', goNext);
  finishButton.addEventListener('click', requestFinish);
  toResultsButton.addEventListener('click', showResults);
  $('review-answers').addEventListener('click', () => startReview(0));

  $('dialog-cancel').addEventListener('click', () => dialog.close());
  $('dialog-finish').addEventListener('click', () => {
    dialog.close();
    complete();
  });
  $('dialog-goto').addEventListener('click', () => {
    dialog.close();
    show(deck.findIndex((_, i) => !isAnswered(i)), true);
  });

  document.addEventListener('keydown', (event) => {
    if (event.altKey || event.ctrlKey || event.metaKey || view === 'results' || dialog.open) return;
    const target = event.target as HTMLElement;
    if (target.closest('input, select, textarea')) return;

    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const next = current + (event.key === 'ArrowLeft' ? -1 : 1);
      if (next >= 0 && next < deck.length) {
        event.preventDefault();
        show(next, true);
      }
      return;
    }

    const article = deck[current];
    if (optionsHidden(article)) {
      if (event.key === 'Enter' && !target.closest('button, a, summary')) {
        event.preventDefault();
        revealOptions(article);
      }
    } else if (view === 'quiz' && !article.dataset.answered) {
      const key = event.key.toUpperCase();
      const position = /^[1-9]$/.test(key) ? Number(key) - 1 : KEYS.indexOf(key);
      const button = optionButtons(article)[position];
      if (button) {
        event.preventDefault();
        answer(article, button);
      }
    } else if (event.key.toUpperCase() === 'G' && view === 'quiz') {
      event.preventDefault();
      toggleGuess(article);
    } else if (event.key === 'Enter') {
      // Let Enter activate whatever control has focus (links, buttons, the "other options" toggle).
      if (target.closest('button, a, summary')) return;
      event.preventDefault();
      goNext();
    }
  });

  // --- Go -------------------------------------------------------------------

  if (run.finishedAt) {
    showResults();
  } else {
    player.hidden = false;
    deck[current].hidden = false;
    updateChrome();
  }
}
