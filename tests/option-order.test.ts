import { test } from 'node:test';
import assert from 'node:assert/strict';
import { lastAnswerPositions, optionOrders, type OptionOrderInput } from '../src/scripts/option-order.ts';

const questions = (count: number, optionCount = 4): OptionOrderInput[] =>
  Array.from({ length: count }, (_, i) => ({ id: `q${i}`, optionCount, answer: i % optionCount }));

test('every order is a permutation of the original options', () => {
  const orders = optionOrders(questions(50), new Map());
  for (const order of Object.values(orders)) assert.deepEqual([...order].sort(), [0, 1, 2, 3]);
});

test('correct answers are spread evenly over the positions within a run', () => {
  for (let attempt = 0; attempt < 20; attempt++) {
    const input = questions(41);
    const orders = optionOrders(input, new Map());
    const counts = [0, 0, 0, 0];
    for (const q of input) counts[orders[q.id].indexOf(q.answer)]++;
    assert.ok(Math.max(...counts) - Math.min(...counts) <= 1, `uneven positions: ${counts}`);
  }
});

test('a question never repeats the position its correct answer had last time', () => {
  for (let attempt = 0; attempt < 20; attempt++) {
    const input = questions(40);
    const last = new Map(input.map((q, i) => [q.id, i % 4]));
    const orders = optionOrders(input, last);
    for (const q of input) assert.notEqual(orders[q.id].indexOf(q.answer), last.get(q.id));
  }
});

test('the last position comes from the most recently started run', () => {
  const runs = [
    { startedAt: 2, optionOrder: { a: [3, 2, 1, 0] } }, // answer 0 shown at D
    { startedAt: 1, optionOrder: { a: [0, 1, 2, 3] } }, // older: answer 0 shown at A
  ];
  const positions = lastAnswerPositions(runs, (id) => (id === 'a' ? 0 : undefined));
  assert.equal(positions.get('a'), 3);
});
