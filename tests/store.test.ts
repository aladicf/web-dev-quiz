import { test } from 'node:test';
import assert from 'node:assert/strict';
import { MASTERED_REVIEW_DAYS, isDue, isMastered, questionStatuses, type Run } from '../src/scripts/store.ts';

/** One run per answer, so the same question can be answered several times. Times are local. */
function runsFor(answers: [correct: boolean, at: string, guessed?: boolean][]): Run[] {
  return answers.map(([correct, at, guessed], i) => {
    const time = new Date(at).getTime();
    return {
      id: `run${i}`,
      title: '',
      query: '',
      startedAt: time,
      updatedAt: time,
      questionIds: ['q'],
      optionOrder: {},
      answers: { q: { choice: 0, correct, guessed, at: time } },
      current: 0,
    };
  });
}

const statusOf = (answers: Parameters<typeof runsFor>[0]) => questionStatuses(runsFor(answers)).get('q')!;
const midnight = (y: number, m: number, d: number) => new Date(y, m - 1, d).getTime();

test('a wrong answer is due for review at the start of the next day', () => {
  const s = statusOf([[false, '2026-12-07T18:00']]);
  assert.equal(s.dueAt, midnight(2026, 12, 8));
  assert.equal(isDue(s, new Date('2026-12-07T23:59').getTime()), false);
  assert.equal(isDue(s, new Date('2026-12-08T00:01').getTime()), true);
});

test('right answers on the due day step through 1, 3 and 7 days, then a long-term check', () => {
  const s = statusOf([
    [false, '2026-12-07T18:00'],
    [true, '2026-12-08T09:00'], // due day: next review in 3 days
    [true, '2026-12-11T09:00'], // due day: next review in 7 days
    [true, '2026-12-18T09:00'], // passed the last short review
  ]);
  assert.equal(s.dueAt, midnight(2026, 12, 18 + MASTERED_REVIEW_DAYS));
});

test('a right answer before the due day does not move the schedule', () => {
  const s = statusOf([
    [false, '2026-12-07T18:00'],
    [true, '2026-12-07T19:00'],
  ]);
  assert.equal(s.reviewStep, 0);
  assert.equal(s.dueAt, midnight(2026, 12, 8));
});

test('a wrong answer during the schedule starts it again', () => {
  const s = statusOf([
    [false, '2026-12-07T18:00'],
    [true, '2026-12-08T09:00'],
    [false, '2026-12-11T09:00'],
  ]);
  assert.equal(s.reviewStep, 0);
  assert.equal(s.dueAt, midnight(2026, 12, 12));
});

test('a question answered right the first time comes back after the long-term interval', () => {
  const s = statusOf([[true, '2026-12-07T18:00']]);
  assert.equal(s.dueAt, midnight(2026, 12, 7 + MASTERED_REVIEW_DAYS));
  assert.equal(isMastered('q', new Map([['q', s]]), new Set()), true);
});

test('a guessed right answer is reviewed like a wrong one and is not mastered', () => {
  const s = statusOf([[true, '2026-12-07T18:00', true]]);
  assert.equal(s.lastCorrect, true);
  assert.equal(s.lastGuessed, true);
  assert.equal(s.dueAt, midnight(2026, 12, 8));
  assert.equal(isMastered('q', new Map([['q', s]]), new Set()), false);
});

test('an "I know this" tick counts as mastered only until the question is answered', () => {
  const known = new Set(['q']);
  assert.equal(isMastered('q', new Map(), known), true);
  const wrong = statusOf([[false, '2026-12-07T18:00']]);
  assert.equal(isMastered('q', new Map([['q', wrong]]), known), false);
});
