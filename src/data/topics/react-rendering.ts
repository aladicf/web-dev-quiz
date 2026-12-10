import type { Topic } from '../types';

export const reactRendering: Topic = {
  slug: 'react-rendering',
  title: 'React: rendering, keys, state management, performance',
  blurb: 'How React updates the DOM, why keys matter, where state belongs, how to speed things up, and the React Compiler.',
  questions: [
    {
      id: 'render-phases-1',
      prompt: 'What happens, in order, when state changes in a component?',
      options: [
        { text: 'Trigger, render (call the component), reconcile (diff the trees), commit (apply minimal DOM changes)', why: 'Correct. Only the commit phase touches the real DOM.' },
        { text: 'React throws away the old DOM and rebuilds the entire page from scratch on every change', why: 'React diffs the new tree against the old one and only changes what is different.' },
        { text: 'React commits the new state to the DOM first, and only then calls the component function', why: 'React has to render first to know what to commit.' },
        { text: 'The browser re-downloads the JavaScript bundle and runs the whole app again from the top', why: 'Re-rendering is purely in memory; nothing is downloaded.' },
      ],
      answer: 0,
      explanation:
        'The "virtual DOM" is a lightweight tree of JavaScript objects describing the UI. React compares the new tree with the previous one and computes the smallest set of DOM operations. Because rendering just calls functions, render functions must be pure: same inputs, same output, no side effects.',
      docs: { title: 'React docs: Render and commit', url: 'https://react.dev/learn/render-and-commit' },
    },
    {
      id: 'render-children-1',
      prompt: 'A parent component re-renders. Its child receives exactly the same props as before. By default, what happens to the child?',
      options: [
        { text: 'It re-renders too', why: 'Correct. React re-renders the whole subtree by default, unless the child is memoized.' },
        { text: 'It is skipped automatically because its props did not change', why: 'Only `React.memo` (or the React Compiler) adds that props comparison.' },
        { text: 'It unmounts and mounts again, losing its state', why: 'Re-rendering keeps state. Unmounting happens when the element type or key changes.' },
        { text: 'React throws a warning', why: 'This is normal behavior, so no warning.' },
      ],
      answer: 0,
      explanation:
        'This is usually fine because rendering is cheap and the DOM is only touched where something changed. Optimize only when you measure a problem: move state down closer to where it is used, pass components as `children` so they are not re-created, or wrap expensive pure children in `React.memo`.',
      docs: { title: 'React docs: memo', url: 'https://react.dev/reference/react/memo' },
    },
    {
      id: 'render-keys-1',
      prompt: 'Why is using the array index as `key` risky in a list that can be reordered or have items inserted?',
      options: [
        { text: 'Keys identify items between renders; indexes shift, so state and DOM can stick to the wrong item', why: 'Correct. For example, typed text in an input can jump to a different row.' },
        { text: 'Indexes are not allowed as keys at all, and React throws an error when it finds them', why: 'They are allowed and fine for static lists that never reorder.' },
        { text: 'Indexes are slower for React to compare than string keys, so long lists render slowly', why: 'Performance of comparison is not the issue; identity is.' },
        { text: 'React requires keys to be strings, so number indexes are silently ignored', why: 'Numbers work as keys too; what matters is that they are stable and unique.' },
      ],
      answer: 0,
      explanation:
        'With a stable unique key (an ID from your data), React can move, add and remove the right items and preserve their state. If you insert an item at the top of an index-keyed list, every item gets a new index, so React thinks the content of each position changed. Bonus trick: changing a component\'s `key` forces React to throw it away and create a new one, which is a clean way to reset its state.',
      example: {
        lang: 'tsx',
        code: `{todos.map(todo => <TodoItem key={todo.id} todo={todo} />)}

// Reset a form when switching user:
<ProfileForm key={userId} userId={userId} />`,
      },
      docs: { title: 'React docs: Rendering lists and keys', url: 'https://react.dev/learn/rendering-lists' },
    },
    {
      id: 'render-pure-1',
      prompt: 'Which of these is fine to do directly in a component\'s render body?',
      options: [
        { text: 'Compute a filtered list from props', why: 'Correct. Pure calculations from props and state belong in render.' },
        { text: 'Call `fetch()` to load data', why: 'Network requests are side effects. Do them in effects, event handlers, a data library, or a Server Component.' },
        { text: 'Call `setState` unconditionally', why: 'This triggers another render, which calls `setState` again: an infinite loop.' },
        { text: 'Add an event listener to `window`', why: 'This adds a new listener every render and never removes it. Use an effect with cleanup.' },
      ],
      answer: 0,
      explanation:
        'Rendering must be pure: same inputs produce the same JSX, with no side effects. React may render a component more than once (Strict Mode double renders in development, or concurrent rendering), so side effects in render cause duplicated requests and bugs.',
      docs: { title: 'React docs: Keeping components pure', url: 'https://react.dev/learn/keeping-components-pure' },
    },
    {
      id: 'state-where-1',
      prompt: 'Your app shows a list of products fetched from an API. Where should that data usually live?',
      options: [
        { text: 'In a server-state library like TanStack Query or SWR, or in framework data fetching', why: 'Correct. They handle caching, loading/error states, refetching, deduplication and race conditions.' },
        { text: 'Copied into a global Redux store after every fetch, so every component can read it', why: 'Possible, but you rebuild caching and invalidation yourself. Copying server data into client state is a common anti-pattern.' },
        { text: 'In a `useRef`, so that updating the products never triggers a re-render', why: 'Updating a ref does not re-render the list.' },
        { text: 'In localStorage, read again on every render so the data is always current', why: 'localStorage is synchronous and string-only; it is not a data-fetching cache.' },
      ],
      answer: 0,
      explanation:
        'Separate kinds of state: local UI state (`useState`/`useReducer`), shared rarely-changing state (context), shared fast-changing client state (Zustand, Redux Toolkit, Jotai), server state (TanStack Query, SWR, Server Components), URL state (search params for filters and tabs), and form state (React Hook Form). Keep state as local as possible.',
      docs: { title: 'TanStack Query: Does this replace client state?', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/does-this-replace-client-state' },
    },
    {
      id: 'state-url-1',
      prompt: 'A product list has filters and a page number. Users want to share and bookmark filtered results. Where should the filter state live?',
      options: [
        { text: 'In the URL search params (for example `?category=shoes&page=2`)', why: 'Correct. The URL is shareable, bookmarkable and survives a refresh.' },
        { text: 'In `useState` inside the list component that shows the results', why: 'The state is lost on refresh and cannot be shared as a link.' },
        { text: 'In a context provider that wraps the whole product list page', why: 'Context is in memory; it does not survive refresh or sharing.' },
        { text: 'In a cookie that the server reads when it renders the page', why: 'Cookies are sent with every request and are not part of the link you share.' },
      ],
      answer: 0,
      explanation:
        'URL state is underused: it gives you deep links, working back/forward buttons and refresh-proof state for free. Frameworks give you hooks to read and write it (for example `useSearchParams` in Next.js).',
      docs: { title: 'Next.js tutorial: Adding search and pagination', url: 'https://nextjs.org/learn/dashboard-app/adding-search-and-pagination' },
    },
    {
      id: 'perf-lazy-1',
      prompt: 'What is code splitting with `React.lazy` and `Suspense`?',
      options: [
        { text: 'Putting a component in its own bundle that loads when it first renders, with a fallback meanwhile', why: 'Correct. The component\'s code is downloaded on demand instead of being part of the initial bundle.' },
        { text: 'Rendering a component only once the user scrolls it into view, using an `IntersectionObserver`', why: '`lazy` loads the code when the component first renders, not when it scrolls into view.' },
        { text: 'Splitting a large component\'s render work over several frames so that the page stays responsive', why: 'That is closer to transitions and concurrent rendering. `lazy` is about how much code is downloaded.' },
        { text: 'Rendering the component on the server and streaming its HTML to the browser in smaller pieces', why: 'That is streaming server rendering. `lazy` splits the client JavaScript bundle.' },
      ],
      answer: 0,
      explanation:
        'Code splitting reduces the initial JavaScript the user downloads, which improves load time and INP. Good candidates: heavy components that are not on the first screen (charts, editors, maps, modals). Frameworks like Next.js already split by route automatically.',
      example: {
        lang: 'tsx',
        code: `const Chart = lazy(() => import('./Chart'));

<Suspense fallback={<Spinner />}>
  <Chart />
</Suspense>`,
      },
      docs: { title: 'React docs: lazy', url: 'https://react.dev/reference/react/lazy' },
    },
    {
      id: 'perf-measure-1',
      prompt: 'A page feels slow. What should you do first?',
      options: [
        { text: 'Measure with the React Profiler and the browser Performance tab to find the real bottleneck', why: 'Correct. Optimizing without measuring often fixes the wrong thing.' },
        { text: 'Wrap every component in `React.memo` and every function in `useCallback` straight away', why: 'This adds complexity and overhead everywhere and may not touch the real problem.' },
        { text: 'Rewrite the app in a faster framework, since React itself is usually the bottleneck', why: 'Far too drastic before you even know the cause.' },
        { text: 'Remove all images from the page, because images are always the main cause of slowness', why: 'Images may or may not be the problem. Measure first.' },
      ],
      answer: 0,
      explanation:
        'Typical fixes after measuring: move state down so fewer components re-render, split large components, memoize a specific expensive part, virtualize long lists (TanStack Virtual), code split heavy modules, and use `useTransition`/`useDeferredValue` to keep typing responsive during heavy updates.',
      sayIt: 'I write straightforward code first, measure when something feels slow, then fix the specific bottleneck.',
      docs: { title: 'Chrome DevTools: Analyze runtime performance', url: 'https://developer.chrome.com/docs/devtools/performance' },
    },
    {
      id: 'perf-virtual-1',
      prompt: 'You need to show a scrollable table with 10,000 rows. What technique keeps it fast?',
      options: [
        { text: 'Virtualization: render only the rows currently visible, plus a small buffer', why: 'Correct. The DOM stays small no matter how big the data is.' },
        { text: 'Wrap each of the 10,000 rows in `React.memo` so none of them re-render', why: 'It may reduce re-renders, but you still create 10,000 rows of DOM on mount.' },
        { text: 'Use the array index as the key, which makes rendering each row faster', why: 'Keys do not reduce the amount of DOM; index keys can cause other bugs.' },
        { text: 'Render all rows inside a `useEffect`, so they are added after the first paint', why: 'That only delays the same amount of work.' },
      ],
      answer: 0,
      explanation:
        'Libraries like TanStack Virtual calculate which rows are in view from the scroll position and row heights, and only render those. Pagination or infinite scroll are product-level alternatives.',
      docs: { title: 'web.dev: Virtualize large lists', url: 'https://web.dev/articles/virtualize-long-lists-react-window' },
    },
    {
      id: 'perf-transition-1',
      prompt: 'Typing into a search box filters a huge list, and the typing feels laggy. Which React feature is designed for this?',
      options: [
        { text: '`useTransition` or `useDeferredValue`, to mark the list update as non-urgent', why: 'Correct. React keeps the input responsive and renders the expensive list when it can.' },
        { text: '`useRef` to store the list, so filtering does not cause any re-render', why: 'Refs do not re-render, so the list would not update at all.' },
        { text: '`useLayoutEffect` to filter synchronously before the browser paints', why: 'That runs before paint and makes the lag worse.' },
        { text: '`useContext` to share the query, so only the input re-renders on typing', why: 'Context changes how data is shared, not how urgent an update is.' },
      ],
      answer: 0,
      explanation:
        '`const deferredQuery = useDeferredValue(query)` gives you a value that "lags behind" during heavy renders; filter using it while the input uses the real `query`. `startTransition(() => setFilter(x))` marks a state update as interruptible. Debouncing is another valid tool.',
      docs: { title: 'React docs: useDeferredValue', url: 'https://react.dev/reference/react/useDeferredValue' },
    },
    {
      id: 'react-composition-1',
      prompt: 'What does "composition over inheritance" mean in React?',
      options: [
        { text: 'Build UI by nesting components and passing `children` or components as props, not by extending classes', why: 'Correct. React has no need for component inheritance hierarchies.' },
        { text: 'Always use class components with `extends`, so shared behaviour lives in one base component', why: 'Inheritance between components is discouraged in React.' },
        { text: 'Put all the logic in one big component, so that nothing has to be passed around as props', why: 'Composition is the opposite: small pieces combined together.' },
        { text: 'Use CSS inheritance instead of props, so child components pick up their parent\'s styles', why: 'This is about component structure, not CSS.' },
      ],
      answer: 0,
      explanation:
        'Example: a `Card` that accepts `children`, or a `Layout` that accepts `sidebar` and `content` props. Composition keeps components small and flexible, and avoids giant components with dozens of configuration props. It can also solve prop drilling without context, since the parent can pass already-configured elements down.',
      example: {
        lang: 'tsx',
        code: `function Card({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="card">
      <h2>{title}</h2>
      {children}
    </section>
  );
}`,
      },
      docs: { title: 'React docs: Passing JSX as children', url: 'https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children' },
    },
    {
      id: 'react-error-boundary-1',
      prompt: 'What does an error boundary do?',
      options: [
        { text: 'Catches errors thrown while rendering its children and shows a fallback UI instead', why: 'Correct. Without one, a render error unmounts the whole tree.' },
        { text: 'Catches errors in event handlers and async code, such as a failed `fetch` call', why: 'Error boundaries do not catch errors in event handlers or async callbacks; use try/catch there.' },
        { text: 'Prevents all JavaScript errors in the app, so the browser console stays clean', why: 'It only handles rendering errors in its subtree.' },
        { text: 'Validates props before rendering, and refuses to render when a prop has the wrong type', why: 'That would be TypeScript or a schema validator.' },
      ],
      answer: 0,
      explanation:
        'Error boundaries are still written as class components (with `getDerivedStateFromError`/`componentDidCatch`), or via the `react-error-boundary` package. Frameworks provide them too: in Next.js, an `error.tsx` file is an error boundary for that route segment.',
      docs: { title: 'React docs: Error boundaries', url: 'https://react.dev/reference/react/Component#catching-rendering-errors-with-an-error-boundary' },
    },
    {
      id: 'compiler-what-1',
      prompt: 'What is the React Compiler?',
      options: [
        { text: 'A build-time tool that memoizes components and hooks automatically, so plain code skips needless work', why: 'Correct. It adds the equivalent of `React.memo`, `useMemo` and `useCallback` for you, often more precisely than you would by hand.' },
        { text: 'A new runtime that replaces React\'s virtual DOM with direct, fine-grained updates to the real DOM', why: 'React still renders and reconciles as before. The compiler only transforms your code at build time to cache work.' },
        { text: 'A TypeScript-to-JavaScript compiler that replaces Babel or SWC in the build pipeline', why: 'It runs as a plugin inside those tools (for example `babel-plugin-react-compiler`); it does not replace them.' },
        { text: 'A server feature that turns components into static HTML files when the app is built', why: 'That is server rendering or static generation. The compiler is about re-render performance in any React app.' },
      ],
      answer: 0,
      explanation:
        'React Compiler 1.0 was released in October 2025. It analyzes each component and hook and caches values, callbacks and JSX so that only the parts depending on changed inputs are recomputed. It can even memoize after an early return or inside conditions, which hand-written hooks cannot. It works best with React 19 (React 17/18 need the `react-compiler-runtime` package). Setup: Babel plugin for Vite and others, `reactCompiler: true` in `next.config` for Next.js 16, enabled by default in new Expo apps. Compiled components show a "Memo ✨" badge in React DevTools.',
      sayIt: 'The React Compiler memoizes automatically at build time, so I write plain components and only reach for manual memoization when I need precise control.',
      docs: { title: 'React docs: Introduction to React Compiler', url: 'https://react.dev/learn/react-compiler/introduction' },
    },
    {
      id: 'compiler-rules-1',
      prompt: 'What does the React Compiler require from your code?',
      options: [
        { text: 'That it follows the Rules of React: pure rendering, no mutating props or state, and the Rules of Hooks', why: 'Correct. The compiler relies on these guarantees to know what is safe to cache.' },
        { text: 'That every component is written in TypeScript, with fully typed props and explicit return types', why: 'It works with plain JavaScript too. Types are not what it analyzes.' },
        { text: 'That you first remove every `useMemo` and `useCallback` from the codebase by hand', why: 'Existing manual memoization can stay; the compiler works alongside it.' },
        { text: 'That all function components are converted to class components before compiling', why: 'It optimizes function components and hooks, not class components.' },
      ],
      answer: 0,
      explanation:
        'When the compiler detects code it cannot safely optimize, it skips that component or hook and leaves it as it was, instead of failing the build. Not every violation can be detected, so turn on the lint rules: the compiler-powered rules now ship in the `recommended` config of `eslint-plugin-react-hooks`. They flag things like mutating values during render, reading refs during render or calling `setState` in render. Strict Mode helps surface impure components too.',
      docs: { title: 'React docs: Rules of React', url: 'https://react.dev/reference/rules' },
    },
    {
      id: 'compiler-purity-1',
      prompt: 'This component works today. Why is it a problem, especially once the React Compiler is enabled?',
      snippet: {
        lang: 'tsx',
        code: `function TodoList({ todos }: { todos: Todo[] }) {
  todos.sort((a, b) => a.due - b.due);
  return <ul>{todos.map(t => <li key={t.id}>{t.title}</li>)}</ul>;
}`,
      },
      options: [
        { text: 'It mutates a prop during render, which the compiler assumes never happens; use `todos.toSorted(...)`', why: 'Correct. `sort` changes the parent\'s array in place, which breaks purity and the assumptions memoization relies on.' },
        { text: 'Sorting is too slow to do during render, so it has to move into a `useEffect`', why: 'Sorting a normal list is fine. The issue is that `sort` mutates the array the parent owns.' },
        { text: 'The compiler cannot handle arrow functions, such as the comparator passed to `sort`', why: 'Arrow functions are fully supported.' },
        { text: 'Keys must be array indexes whenever a list is sorted, or else the compiler skips the whole component', why: 'The opposite: stable IDs as keys are exactly right when order can change.' },
      ],
      answer: 0,
      explanation:
        'Render must be a pure function of props and state. `sort`, `reverse` and `splice` change the original array; `toSorted`, `toReversed`, `toSpliced` and `[...arr].sort()` return a copy. Mutation also bites without the compiler: the parent\'s data silently changes, and `React.memo` or `useMemo` may not notice because the reference stayed the same.',
      example: {
        lang: 'tsx',
        code: `const sorted = todos.toSorted((a, b) => a.due - b.due);`,
      },
      docs: { title: 'React docs: Components and Hooks must be pure', url: 'https://react.dev/reference/rules/components-and-hooks-must-be-pure' },
    },
    {
      id: 'compiler-manual-1',
      prompt: 'Your project has the React Compiler enabled. Should you still write `useMemo` and `useCallback`?',
      options: [
        { text: 'Mostly no in new code; keep them as an escape hatch, like for a value used as an effect dependency', why: 'Correct. This is the React team\'s guidance: rely on the compiler and use manual memoization where it matters.' },
        { text: 'Yes, everywhere, because the compiler only optimizes code that already uses those hooks', why: 'The compiler memoizes plain code. That is the whole point.' },
        { text: 'No, because React 19 removed both hooks as soon as the compiler became stable', why: 'Both hooks still exist and are supported.' },
        { text: 'Yes, and you must also wrap every component in `React.memo` for the compiler to work', why: 'The compiler already skips re-rendering children whose inputs did not change.' },
      ],
      answer: 0,
      explanation:
        'Existing `useMemo`/`useCallback` calls can stay. Removing them can change what the compiler produces, so do it deliberately and test. It is worth understanding both: why memoization exists (stable references and skipping expensive work) and why a compiler doing it automatically is less error-prone than humans maintaining dependency arrays.',
      docs: { title: 'React docs: Introduction to React Compiler', url: 'https://react.dev/learn/react-compiler/introduction' },
    },
    {
      id: 'compiler-optout-1',
      prompt: 'One component breaks after enabling the React Compiler, and you need a quick fix while you investigate. What do you do?',
      options: [
        { text: 'Add the `\'use no memo\'` directive at the top of that component to opt it out', why: 'Correct. It is a temporary escape hatch; the real fix is usually a Rules of React violation in that component.' },
        { text: 'Add `\'use client\'` to the file so the compiler skips everything in it', why: 'That marks a Client Component boundary in frameworks like Next.js. It does not turn the compiler off.' },
        { text: 'Turn off React Strict Mode, which is what the compiler depends on', why: 'Strict Mode only adds development checks. It does not control compilation, and it often helps find the bug.' },
        { text: 'Add `// @ts-ignore` above the component so the compiler ignores it', why: 'That only silences TypeScript errors.' },
      ],
      answer: 0,
      explanation:
        'Directives: `\'use no memo\'` opts a component, hook or file out. With `compilationMode: \'annotation\'`, only code marked `\'use memo\'` is compiled, which helps adopt it gradually in a big codebase. Then find the cause, often mutation during render or a dependency on something React cannot see, and remove the opt-out.',
      docs: { title: 'React docs: "use no memo"', url: 'https://react.dev/reference/react-compiler/directives/use-no-memo' },
    },
  ],
};
