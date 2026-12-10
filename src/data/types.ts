/**
 * Text fields support two tiny bits of inline markup, rendered by `inline()`:
 *   `code`   -> <code>code</code>
 *   **bold** -> <strong>bold</strong>
 */

export type Lang = 'js' | 'ts' | 'tsx' | 'jsx' | 'css' | 'html' | 'bash' | 'json' | 'http' | 'sql' | 'dockerfile' | 'text';

export interface Snippet {
  code: string;
  lang?: Lang;
}

export interface Option {
  text: string;
  /** For a wrong option: why it is wrong. For the correct option: the one-line reason it is right. */
  why: string;
}

export interface Question {
  /** Unique across all topics; used for progress tracking in localStorage. */
  id: string;
  prompt: string;
  /** Optional code shown with the question. */
  snippet?: Snippet;
  options: Option[];
  /** Index into `options` of the correct answer. */
  answer: number;
  /** Deeper explanation shown after answering, whether right or wrong. */
  explanation: string;
  /** Optional code that supports the explanation. */
  example?: Snippet;
  /** Optional one-sentence summary of the answer. */
  sayIt?: string;
  /** Official documentation (or a trusted reference) to read more and to check the answer against. */
  docs: DocLink;
}

export interface DocLink {
  /** Link text, naming the site and page, e.g. "React docs: useEffect". */
  title: string;
  url: string;
}

export interface Topic {
  slug: string;
  title: string;
  /** Short line shown on the home page. */
  blurb: string;
  /** True for topics added beyond the original study guide. */
  extra?: boolean;
  questions: Question[];
}

export interface Flashcard {
  id: string;
  topic: string;
  prompt: string;
  /** Model answer, a few short paragraphs. Separate paragraphs with a blank line. */
  answer: string;
}
