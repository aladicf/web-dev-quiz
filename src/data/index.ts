import type { Question, Topic } from './types';
import { jsCore } from './topics/js-core.ts';
import { jsAsync } from './topics/js-async.ts';
import { jsModern } from './topics/js-modern.ts';
import { typescript } from './topics/typescript.ts';
import { reactHooks } from './topics/react-hooks.ts';
import { reactRendering } from './topics/react-rendering.ts';
import { tanstackQuery } from './topics/tanstack-query.ts';
import { nextjs } from './topics/nextjs.ts';
import { nextjsData } from './topics/nextjs-data.ts';
import { nextjsApi } from './topics/nextjs-api.ts';
import { cms } from './topics/cms.ts';
import { htmlCss } from './topics/html-css.ts';
import { accessibility } from './topics/accessibility.ts';
import { performanceSeo } from './topics/performance-seo.ts';
import { gitCicd } from './topics/git-cicd.ts';
import { testing } from './topics/testing.ts';
import { softwareDesign } from './topics/software-design.ts';
import { auth } from './topics/auth.ts';
import { webPlatform } from './topics/web-platform.ts';
import { backend } from './topics/backend.ts';
import { databases } from './topics/databases.ts';

export const topics: Topic[] = [
  jsCore,
  jsAsync,
  jsModern,
  typescript,
  reactHooks,
  reactRendering,
  tanstackQuery,
  nextjs,
  nextjsData,
  nextjsApi,
  cms,
  htmlCss,
  accessibility,
  performanceSeo,
  gitCicd,
  testing,
  softwareDesign,
  auth,
  webPlatform,
  backend,
  databases,
];

export interface QuestionWithTopic extends Question {
  topic: Pick<Topic, 'slug' | 'title'>;
}

export const allQuestions: QuestionWithTopic[] = topics.flatMap((t) =>
  t.questions.map((q) => ({ ...q, topic: { slug: t.slug, title: t.title } })),
);

// Fail the dev server / build loudly if the question bank has a data mistake.
const seen = new Set<string>();
for (const q of allQuestions) {
  if (seen.has(q.id)) throw new Error(`Duplicate question id: ${q.id}`);
  seen.add(q.id);
  if (q.options.length < 2) throw new Error(`Question ${q.id} needs at least two options`);
  if (!Number.isInteger(q.answer) || q.answer < 0 || q.answer >= q.options.length) {
    throw new Error(`Question ${q.id} has an answer index outside its options`);
  }
}
