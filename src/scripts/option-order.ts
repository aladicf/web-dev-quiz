/**
 * Decides the order answer options are shown in for a new run. Kept free of the DOM so it can be tested.
 */
import type { Run } from './store';

export function shuffle<T>(items: T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

/** Where each question's correct answer was shown the last time it appeared in a run (0 = A). */
export function lastAnswerPositions(
  runs: Pick<Run, 'startedAt' | 'optionOrder'>[],
  answerIndex: (id: string) => number | undefined,
): Map<string, number> {
  const positions = new Map<string, number>();
  for (const run of [...runs].sort((a, b) => a.startedAt - b.startedAt)) {
    for (const [id, order] of Object.entries(run.optionOrder)) {
      const answer = answerIndex(id);
      if (answer !== undefined) positions.set(id, order.indexOf(answer));
    }
  }
  return positions;
}

export interface OptionOrderInput {
  id: string;
  optionCount: number;
  /** Index of the correct option in the question's original option list. */
  answer: number;
}

/**
 * Per question, the original option indexes in display order. Correct answers are spread evenly over
 * the positions (A, B, C, D) within the run, and a question never repeats the position its correct
 * answer had last time.
 */
export function optionOrders(
  questions: OptionOrderInput[],
  lastPosition: Map<string, number>,
  random: () => number = Math.random,
): Record<string, number[]> {
  const used: number[] = [];
  const orders: Record<string, number[]> = {};
  for (const { id, optionCount, answer } of questions) {
    const positions = [...Array(optionCount).keys()];
    const candidates = shuffle(positions, random).filter((p) => optionCount < 2 || p !== lastPosition.get(id));
    const target = candidates.reduce((best, p) => ((used[p] ?? 0) < (used[best] ?? 0) ? p : best));
    used[target] = (used[target] ?? 0) + 1;
    const order = shuffle(positions.filter((i) => i !== answer), random);
    order.splice(target, 0, answer);
    orders[id] = order;
  }
  return orders;
}
