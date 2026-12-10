/**
 * Quiz runs, kept in this browser's localStorage. Every answer ever given lives inside a run,
 * so per-question status (never answered / last wrong / last right) is derived from the runs.
 * Storage can be unavailable (private mode, blocked site data), so every access is guarded:
 * the quiz still works, it just isn't remembered.
 */

export const PASS_MARK = 70;
/** Days until each review of a question you got wrong (or guessed). Passing the last one ends the short schedule. */
export const REVIEW_INTERVALS = [1, 3, 7];
/** Days after the latest sure, correct answer before a mastered question comes back for a quick re-check. */
export const MASTERED_REVIEW_DAYS = 30;
// Key names kept from an earlier version of the app so existing data is not lost.
const KEY = 'interview-quiz:runs:v1';
const KNOWN_KEY = 'interview-quiz:flashcards:v1';
const MAX_RUNS = 500;

export interface RunAnswer {
  /** Index of the chosen option in the question's original (unshuffled) option list. */
  choice: number;
  correct: boolean;
  /** The answer was correct, but the user marked it as a guess. */
  guessed?: boolean;
  at: number;
}

export interface Run {
  id: string;
  title: string;
  /** The URL query that created the run, so "new questions on the same topics" can repeat it. */
  query: string;
  startedAt: number;
  updatedAt: number;
  finishedAt?: number;
  questionIds: string[];
  /** Per question, the original option indexes in the order they were shown. */
  optionOrder: Record<string, number[]>;
  answers: Record<string, RunAnswer>;
  /** Index into questionIds of the question being viewed. */
  current: number;
}

export interface QuestionStatus {
  attempts: number;
  correct: number;
  lastCorrect: boolean;
  /** The latest answer was correct but marked as a guess. */
  lastGuessed: boolean;
  lastAt: number;
  /** Index into REVIEW_INTERVALS of the scheduled review. */
  reviewStep: number;
  /** Start of the local day the next review is due, or undefined when no review is scheduled. */
  dueAt?: number;
}

export function loadRuns(): Run[] {
  try {
    const parsed: unknown = JSON.parse(localStorage.getItem(KEY) ?? '[]');
    return Array.isArray(parsed) ? (parsed as Run[]) : [];
  } catch {
    return [];
  }
}

function writeRuns(runs: Run[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(runs));
  } catch {
    // Not persisted; the current page still works.
  }
}

export function getRun(id: string): Run | undefined {
  return loadRuns().find((r) => r.id === id);
}

/** Insert or update a run. The oldest finished runs are dropped beyond MAX_RUNS. */
export function saveRun(run: Run): void {
  run.updatedAt = Date.now();
  const runs = loadRuns().filter((r) => r.id !== run.id);
  runs.push(run);
  while (runs.length > MAX_RUNS) {
    const oldestFinished = runs.findIndex((r) => r.finishedAt);
    runs.splice(oldestFinished === -1 ? 0 : oldestFinished, 1);
  }
  writeRuns(runs);
}

export function deleteRun(id: string): void {
  writeRuns(loadRuns().filter((r) => r.id !== id));
}

export function clearRuns(): void {
  try {
    localStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}

export function newRunId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/** Midnight (local time) `days` days after the day of `ts`. */
function startOfDayPlus(ts: number, days: number): number {
  const date = new Date(ts);
  date.setHours(0, 0, 0, 0);
  date.setDate(date.getDate() + days);
  return date.getTime();
}

/**
 * Status of every question that has been answered at least once, across all runs.
 * Also replays the review schedule: a wrong or guessed answer schedules a review 1 day later; a sure,
 * right answer on or after the due day moves on to the next interval (3, then 7 days), and passing the
 * last one ends the short schedule. Right answers before the due day do not move it. A question with no
 * short review pending comes back MASTERED_REVIEW_DAYS after its latest sure, right answer.
 */
export function questionStatuses(runs: Run[] = loadRuns()): Map<string, QuestionStatus> {
  const answers = runs
    .flatMap((run) => Object.entries(run.answers).map(([id, a]) => ({ id, ...a })))
    .sort((a, b) => a.at - b.at);
  const statuses = new Map<string, QuestionStatus>();
  for (const a of answers) {
    const s = statuses.get(a.id) ?? { attempts: 0, correct: 0, lastCorrect: false, lastGuessed: false, lastAt: 0, reviewStep: 0 };
    const sure = a.correct && !a.guessed;
    s.attempts++;
    if (a.correct) s.correct++;
    s.lastCorrect = a.correct;
    s.lastGuessed = a.correct && !!a.guessed;
    s.lastAt = a.at;
    if (!sure) {
      s.reviewStep = 0;
      s.dueAt = startOfDayPlus(a.at, REVIEW_INTERVALS[0]);
    } else if (s.dueAt !== undefined && a.at >= s.dueAt) {
      s.reviewStep++;
      s.dueAt = s.reviewStep < REVIEW_INTERVALS.length ? startOfDayPlus(a.at, REVIEW_INTERVALS[s.reviewStep]) : undefined;
    }
    statuses.set(a.id, s);
  }
  for (const s of statuses.values()) {
    if (s.dueAt === undefined && s.lastCorrect && !s.lastGuessed) s.dueAt = startOfDayPlus(s.lastAt, MASTERED_REVIEW_DAYS);
  }
  return statuses;
}

export function isDue(status: QuestionStatus | undefined, now = Date.now()): boolean {
  return status?.dueAt !== undefined && status.dueAt <= now;
}

/** Question and flashcard ids ticked "I know this" on the flashcards page. */
export function loadKnown(): Set<string> {
  try {
    const value: unknown = JSON.parse(localStorage.getItem(KNOWN_KEY) ?? '[]');
    return new Set(Array.isArray(value) ? value.filter((v): v is string => typeof v === 'string') : []);
  } catch {
    return new Set();
  }
}

export function clearKnown(): void {
  try {
    localStorage.removeItem(KNOWN_KEY);
  } catch {
    // Nothing to clear.
  }
}

export function saveKnown(ids: string[]): void {
  try {
    localStorage.setItem(KNOWN_KEY, JSON.stringify(ids));
  } catch {
    // Not persisted (private mode or storage blocked).
  }
}

/** Mastered: last answered correctly (not a guess) in a quiz, or, if never answered, ticked "I know this" on a flashcard. */
export function isMastered(id: string, statuses: Map<string, QuestionStatus>, known: Set<string>): boolean {
  const s = statuses.get(id);
  return s ? s.lastCorrect && !s.lastGuessed : known.has(id);
}

export interface RunScore {
  total: number;
  answered: number;
  correct: number;
  /** Correct answers as a share of all questions in the run (skipped questions count as not correct). */
  percent: number;
  passed: boolean;
}

export function scoreRun(run: Run): RunScore {
  const total = run.questionIds.length;
  const answers = Object.values(run.answers);
  const correct = answers.filter((a) => a.correct).length;
  const percent = total ? Math.round((correct / total) * 100) : 0;
  return { total, answered: answers.length, correct, percent, passed: percent >= PASS_MARK };
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.round(ms / 1000));
  const h = Math.floor(totalSeconds / 3600);
  const m = Math.floor((totalSeconds % 3600) / 60);
  const s = totalSeconds % 60;
  if (h) return `${h}h ${m}m`;
  return m ? `${m}m ${String(s).padStart(2, '0')}s` : `${s}s`;
}

export function formatDate(ts: number): string {
  return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(ts);
}
