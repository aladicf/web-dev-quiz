import type { Flashcard } from './types';

/**
 * The "rapid-fire self-check" from the study guide, with model answers.
 * These are for practicing out loud: read the prompt, answer in under 30 seconds, then reveal.
 */
export const flashcards: Flashcard[] = [
  {
    id: 'fc-closure',
    topic: 'JavaScript',
    prompt: 'What is a closure, and where have you used one?',
    answer: `A closure is a function plus the scope it was created in. It keeps access to outer variables even after the outer function has returned.

I use them constantly: event handlers that read component state, a debounce helper that keeps its timer ID between calls, factory functions with private state, and every React hook relies on them.`,
  },
  {
    id: 'fc-event-loop',
    topic: 'JavaScript',
    prompt: 'Explain the event loop. What runs first, a promise callback or a setTimeout(..., 0)?',
    answer: `JavaScript runs on one call stack. Slow work like timers and network requests is handed to the browser, and when it finishes its callback is queued. The event loop moves queued callbacks onto the stack whenever the stack is empty.

There are two queues: microtasks (promise callbacks) and macrotasks (timers, events). All microtasks run before the next macrotask, so the promise callback runs first.`,
  },
  {
    id: 'fc-var-let-const',
    topic: 'JavaScript',
    prompt: 'What is the difference between var, let and const?',
    answer: `var is function-scoped and hoisted as undefined. let and const are block-scoped and sit in the temporal dead zone until their line runs, so early access throws.

const cannot be reassigned, but objects it points to can still be mutated. I use const by default, let when I need to reassign, and avoid var.`,
  },
  {
    id: 'fc-this',
    topic: 'JavaScript',
    prompt: 'What does this refer to in a method, and in an arrow function?',
    answer: `In a method called as obj.method(), this is obj. It is decided by how the function is called, so detaching the method loses it.

Arrow functions have no this of their own; they use the this of the surrounding code, which is why they work well as callbacks inside methods.`,
  },
  {
    id: 'fc-fetch-404',
    topic: 'JavaScript',
    prompt: 'Why does fetch not throw on a 404?',
    answer: `fetch only rejects when the request itself fails: network down, DNS failure, CORS block or abort. A 404 or 500 is still a valid HTTP response, so the promise resolves.

You have to check res.ok (or res.status) and throw yourself.`,
  },
  {
    id: 'fc-type-interface',
    topic: 'TypeScript',
    prompt: 'type vs interface: when do you use which?',
    answer: `For object shapes they are mostly interchangeable. Interfaces can be extended and merged by redeclaring; type aliases can express unions, primitives, tuples and mapped types.

My default is interface for object shapes and type for everything else, but I follow the team convention, because consistency matters more.`,
  },
  {
    id: 'fc-unknown-any',
    topic: 'TypeScript',
    prompt: 'Why is unknown safer than any?',
    answer: `any switches type checking off and spreads silently through the code. unknown means "could be anything", and TypeScript forces me to narrow it (typeof, instanceof, a schema) before using it.

I use unknown for API responses, JSON.parse results and caught errors.`,
  },
  {
    id: 'fc-generics',
    topic: 'TypeScript',
    prompt: 'What are generics, and where do you see them in React code?',
    answer: `Generics are type parameters: a placeholder type filled in when a function or type is used, so code works for any type while remembering which one.

In React: useState<User | null>(null), useRef<HTMLInputElement>(null), Promise<User>, and typed API helpers like ApiResponse<T>.`,
  },
  {
    id: 'fc-props-state',
    topic: 'React',
    prompt: 'What is the difference between props and state?',
    answer: `Props are inputs passed down from the parent; they are read-only in the child. State is data the component owns and changes over time; updating it triggers a re-render.

Data flows down through props, and changes flow up through callbacks.`,
  },
  {
    id: 'fc-deps',
    topic: 'React',
    prompt: 'What does the dependency array of useEffect do, and what happens if you get it wrong?',
    answer: `It tells React when to re-run the effect: no array means every render, [] means once after mount, [a, b] means when a or b change.

Missing a dependency gives you stale values (a stale closure). Including an object or function that is recreated every render can cause the effect to run every time, or even an infinite loop if the effect sets state. The exhaustive-deps lint rule helps.`,
  },
  {
    id: 'fc-memo',
    topic: 'React',
    prompt: 'When would you use useMemo or useCallback, and when not?',
    answer: `When a calculation is genuinely expensive, or when I need a stable reference: passing a function or object to a React.memo child, or into another hook's dependency array.

Not by default everywhere: they add complexity and their own cost. I measure first, and the React Compiler can now handle much of this automatically.`,
  },
  {
    id: 'fc-keys',
    topic: 'React',
    prompt: 'Why are keys needed in lists, and why are indexes risky?',
    answer: `Keys tell React which item is which between renders, so it can move, add and remove the right elements and keep their state.

With index keys, inserting or reordering items shifts the indexes, so state (like input text) can stick to the wrong row. I use a stable ID from the data.`,
  },
  {
    id: 'fc-controlled',
    topic: 'React',
    prompt: 'Controlled vs uncontrolled inputs?',
    answer: `Controlled: React state holds the value and onChange updates it. Easy to validate and react to every keystroke.

Uncontrolled: the DOM holds the value and I read it when needed, via a ref or FormData. Less code and fewer re-renders, good for simple forms. For big forms I would use React Hook Form.`,
  },
  {
    id: 'fc-siblings',
    topic: 'React',
    prompt: 'Where would you put state shared by two sibling components?',
    answer: `In their closest common parent, passed down as props along with a callback to update it. That is lifting state up.

If that leads to deep prop drilling, I would consider composition first, then context or a small store.`,
  },
  {
    id: 'fc-server-data',
    topic: 'React',
    prompt: 'How would you handle server data in a React app?',
    answer: `With a server-state tool rather than hand-written effects: TanStack Query or SWR on the client, or Server Components in Next.js.

They handle caching, loading and error states, refetching, deduplication and race conditions. I avoid copying server data into global client state.`,
  },
  {
    id: 'fc-ssr-ssg-isr',
    topic: 'Next.js',
    prompt: 'SSR vs SSG vs ISR: how do you choose?',
    answer: `SSG when content is the same for everyone and rarely changes: fastest, served from a CDN. ISR when it changes occasionally, like CMS content: static, but regenerated on a timer or on demand. SSR when content must be fresh on every request or is personalized.

I default to static or cached and only go dynamic where needed.`,
  },
  {
    id: 'fc-rsc',
    topic: 'Next.js',
    prompt: 'Server Component vs Client Component: how do you decide?',
    answer: `Everything is a Server Component by default: it can fetch data directly, use secrets and ships no JS. I add 'use client' only where I need state, effects, event handlers or browser APIs.

I push the client boundary down to the smallest interactive pieces, like a menu toggle or a form.`,
  },
  {
    id: 'fc-headless',
    topic: 'CMS',
    prompt: 'What is a headless CMS, and what would you model first for a company blog?',
    answer: `A CMS that only manages content and exposes it through an API, with no built-in front end. Editors work in the admin, and I build the site in React/Next.js.

For a blog: a Posts collection (title, slug, excerpt, rich text content, hero image, author relationship, tags relationship, publish date, SEO fields), plus Authors, Tags and Media, and a Global for header/footer/site settings.`,
  },
  {
    id: 'fc-flex-grid',
    topic: 'CSS',
    prompt: 'Flexbox or Grid for this layout, and why?',
    answer: `Flexbox for one-dimensional, content-driven layout: a row or a column, like a navbar or button group. Grid for two-dimensional layout where rows and columns must align, like a page layout or card grid.

They combine well: Grid for the page, Flexbox inside components.`,
  },
  {
    id: 'fc-figma',
    topic: 'CSS',
    prompt: 'How do you go from a Figma file to pixel-accurate, responsive code?',
    answer: `I treat the design as a spec: inspect spacing, sizes, colors and type in Dev Mode, turn repeated values into tokens, and map Auto Layout to Flexbox.

I build reusable components with every state (hover, focus, disabled, loading, error, empty), decide in-between breakpoints sensibly, test with real content, and compare against the design at several widths. When the design is silent, I ask or propose something and explain why.`,
  },
  {
    id: 'fc-dropdown',
    topic: 'Accessibility',
    prompt: 'How do you make a custom dropdown accessible?',
    answer: `Start from a real button with aria-expanded and aria-controls. Support the keyboard: Enter/Space to open, arrow keys to move, Esc to close and return focus to the button. Keep a visible focus style and close on outside click.

Before building it, I check whether a native select or a tested library (Radix, React Aria) already solves it.`,
  },
  {
    id: 'fc-cwv',
    topic: 'Performance',
    prompt: 'What are the three Core Web Vitals, and how would you improve each?',
    answer: `LCP (loading): optimize and prioritize the hero image, render on the server, use a CDN, remove render-blocking resources.

INP (responsiveness): ship less JavaScript, break up long tasks, avoid heavy re-renders.

CLS (visual stability): set dimensions or aspect-ratio on media, reserve space for embeds, and load fonts without layout shift.`,
  },
  {
    id: 'fc-git',
    topic: 'Git',
    prompt: 'Walk me through your Git workflow for a feature, from branch to merge.',
    answer: `Pull the latest main, create a branch like feature/hero-section, and make small focused commits with clear messages. Rebase or merge main in to stay current, push, and open a small PR describing what and why, with screenshots for UI.

CI runs lint, types, tests and a preview deploy. I review my own diff first, address feedback, then merge (often squash) and delete the branch.`,
  },
  {
    id: 'fc-button',
    topic: 'React',
    prompt: 'How would you structure a reusable Button component?',
    answer: `A native button underneath, so keyboard and accessibility work for free. Typed props that extend the native button props, plus a small set of variants and sizes as literal unions, with sensible defaults (including type="button").

Styled with design tokens, all states covered (hover, focus-visible, disabled, loading), rest props spread onto the element, and children for content. If it needs to render as a link, I would add an explicit option rather than misuse a button.`,
  },
];
