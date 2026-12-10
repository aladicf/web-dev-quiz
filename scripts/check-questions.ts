/**
 * Checks the question bank for mistakes and for patterns that make questions too easy to guess.
 * Run with `pnpm lint:questions`. Errors exit with code 1; warnings are printed but do not fail.
 */
import { allQuestions } from '../src/data/index.ts';

const errors: string[] = [];
const warnings: string[] = [];

/** The correct option is a giveaway when it is clearly longer than every other option. */
const ERROR_RATIO = 1.25;
const WARN_RATIO = 1.15;
/** Short options (API names, values) differ by a few characters without giving anything away. */
const ERROR_MIN_DIFF = 15;
const WARN_MIN_DIFF = 10;
/** Prompts that ask the reader to trace code rather than explain a concept. */
const CODE_OUTPUT_PROMPT = /what (does|will) (this|the code|it) (log|print|output)|in what order|what is logged|what is the (value|result)\b/i;

/** `code` and **bold** markup must be balanced, or the raw characters show up on the page. */
function unbalancedMarkup(text: string): boolean {
  const withoutBold = text.replaceAll('**', '');
  return (text.split('**').length - 1) % 2 === 1 || (withoutBold.split('`').length - 1) % 2 === 1;
}

let correctIsLongest = 0;

for (const q of allQuestions) {
  const where = `${q.topic.slug} / ${q.id}`;
  const texts: [string, string][] = [
    ['prompt', q.prompt],
    ['explanation', q.explanation],
    ...q.options.flatMap((o, i): [string, string][] => [
      [`option ${i}`, o.text],
      [`option ${i} why`, o.why],
    ]),
  ];
  if (q.sayIt) texts.push(['sayIt', q.sayIt]);

  for (const [field, text] of texts) {
    if (!text.trim()) errors.push(`${where}: ${field} is empty`);
    else if (unbalancedMarkup(text)) errors.push(`${where}: ${field} has an unmatched \` or **`);
  }

  if (!q.docs) errors.push(`${where}: missing a docs link`);
  else if (!q.docs.url.startsWith('https://')) errors.push(`${where}: docs link must be an https URL`);

  const lengths = q.options.map((o) => o.text.length);
  const correct = lengths[q.answer];
  const longestOther = Math.max(...lengths.filter((_, i) => i !== q.answer));
  if (correct > longestOther) correctIsLongest++;
  const diff = correct - longestOther;
  if (correct > longestOther * ERROR_RATIO && diff >= ERROR_MIN_DIFF) {
    errors.push(`${where}: the correct option is ${correct} characters, the longest other is ${longestOther}`);
  } else if (correct > longestOther * WARN_RATIO && diff >= WARN_MIN_DIFF) {
    warnings.push(`${where}: the correct option is ${correct} characters, the longest other is ${longestOther}`);
  }

  if (CODE_OUTPUT_PROMPT.test(q.prompt)) {
    warnings.push(`${where}: the prompt asks what code outputs; prefer asking what a concept is or why it matters`);
  }
}

for (const w of warnings) console.warn(`warning  ${w}`);
for (const e of errors) console.error(`error    ${e}`);
const share = Math.round((correctIsLongest / allQuestions.length) * 100);
console.log(
  `\n${allQuestions.length} questions: ${errors.length} errors, ${warnings.length} warnings. ` +
    `The correct option is the longest one in ${share}% of questions (25% would be chance with four options).`,
);
if (errors.length) process.exitCode = 1;
