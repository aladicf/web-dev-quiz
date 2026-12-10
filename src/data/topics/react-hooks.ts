import type { Topic } from '../types';

export const reactHooks: Topic = {
  slug: 'react-hooks',
  title: 'React: components, props, state, hooks',
  blurb: 'JSX, one-way data flow, and useState, useEffect, useRef, useMemo, useCallback, useContext.',
  questions: [
    {
      id: 'react-props-state-1',
      prompt: 'What is the key difference between props and state?',
      options: [
        { text: 'Props are passed in by the parent and are read-only; state is owned by the component and can change', why: 'Correct. Changing state triggers a re-render; a child never modifies its own props.' },
        { text: 'Props can be changed freely inside the component, while state is fixed once it has been set', why: 'This is reversed. Props are read-only in the receiving component.' },
        { text: 'State is only for class components, while props are only for function components', why: 'Both work in both. Function components use state via `useState`.' },
        { text: 'Props are global and shared by the whole app, while state is local to one component', why: 'Props are local inputs from the direct parent. Neither is global.' },
      ],
      answer: 0,
      explanation:
        'One-way data flow: data flows down through props, and changes flow up through callbacks (the parent passes `onChange`, the child calls it). The parent then updates its state, which re-renders with new props. This makes it easy to trace where data comes from.',
      sayIt: 'UI is a function of state. I describe what the screen should look like for the current state, and React updates the DOM to match.',
      docs: { title: 'React docs: Thinking in React (props vs state)', url: 'https://react.dev/learn/thinking-in-react' },
    },
    {
      id: 'react-jsx-1',
      prompt: 'Which JSX is valid?',
      options: [
        { text: '`<label htmlFor="email" className="field">Email</label>`', why: 'Correct. JSX uses `htmlFor` and `className` because `for` and `class` are reserved words in JavaScript.' },
        { text: '`<label for="email" class="field">Email</label>`', why: 'This is HTML. In JSX, use `htmlFor` and `className` (React warns about `class`).' },
        { text: '`<button onclick={handleClick}>Save</button>`', why: 'React event props are camelCase: `onClick`.' },
        { text: '`return <h1>Title</h1><p>Text</p>;`', why: 'A component must return a single root. Wrap siblings in a fragment: `<>...</>`.' },
      ],
      answer: 0,
      explanation:
        'JSX compiles to function calls (`jsx(\'label\', { htmlFor: \'email\' })`), so it follows JavaScript rules: camelCase attributes, expressions inside `{ }`, one root element (or a fragment), and every tag must be closed (`<img />`, `<br />`). Inline styles are objects: `style={{ marginTop: 8 }}`.',
      docs: { title: 'React docs: Writing markup with JSX', url: 'https://react.dev/learn/writing-markup-with-jsx' },
    },
    {
      id: 'react-rules-1',
      prompt: 'Which code breaks the Rules of Hooks?',
      options: [
        { text: '`if (isLoggedIn) { const [name, setName] = useState(\'\'); }`', why: 'Correct choice. Hooks must not be called conditionally, in loops, or in nested functions.' },
        { text: 'Calling `useState` twice at the top of a component', why: 'Multiple hooks are fine as long as they are called in the same order every render.' },
        { text: 'Calling `useEffect` inside a custom hook named `useWindowSize`', why: 'Custom hooks can call other hooks. That is their purpose.' },
        { text: 'Calling `useContext` at the top of a component', why: 'This is the correct place for any hook.' },
      ],
      answer: 0,
      explanation:
        'React identifies each hook by its call order. If a hook is skipped in one render, every hook after it gets the wrong state. Rules: call hooks only at the top level of a component or custom hook, and only from React functions. The `eslint-plugin-react-hooks` rules catch violations.',
      docs: { title: 'React docs: Rules of Hooks', url: 'https://react.dev/reference/rules/rules-of-hooks' },
    },
    {
      id: 'react-state-1',
      prompt: 'Why does calling `setCount(count + 1)` three times in one click handler only add 1?',
      options: [
        { text: 'State is a snapshot per render, so all three calls read the same `count` and set the same value', why: 'Correct. `count` does not change until the next render, so each call asks for `0 + 1`.' },
        { text: 'React ignores repeated calls to a setter in one handler and keeps only the first one it receives', why: 'React queues all three calls. They simply all ask for the same value.' },
        { text: 'The setter is asynchronous, so the second and third calls fail while the first is still running', why: 'Nothing fails. The updates are batched, and each one is computed from the same old snapshot.' },
        { text: 'Each setter call starts its own re-render, and React throws away the renders in between', why: 'React batches the three updates into a single render instead of rendering three times.' },
      ],
      answer: 0,
      explanation:
        'State is a snapshot per render. `setCount` does not change the `count` variable you are holding; it schedules a re-render with a new value. React batches the three updates into one render. When the next state depends on the previous one, use the updater function: `setCount(prev => prev + 1)`.',
      example: {
        lang: 'tsx',
        code: `function handleClick() {
  setCount(count + 1); // 0 + 1
  setCount(count + 1); // 0 + 1
  setCount(count + 1); // 0 + 1 → count is 1
}

function handleClickFixed() {
  setCount(c => c + 1);
  setCount(c => c + 1);
  setCount(c => c + 1); // count is 3
}`,
      },
      docs: { title: 'React docs: State as a snapshot', url: 'https://react.dev/learn/state-as-a-snapshot' },
    },
    {
      id: 'react-state-2',
      prompt: 'Which is the correct way to add an item to an array in state?',
      options: [
        { text: "`setItems([...items, 'new'])`", why: 'Correct. You create a new array, so React sees a new reference and re-renders.' },
        { text: "`items.push('new'); setItems(items);`", why: '`push` mutates the existing array. The reference is the same, so React may skip the update, and other code sharing that array sees the change too.' },
        { text: "`items[items.length] = 'new';`", why: 'Mutation without calling the setter never triggers a re-render.' },
        { text: "`setItems(items.push('new'))`", why: '`push` returns the new length (a number), so this replaces your array with a number.' },
      ],
      answer: 0,
      explanation:
        'React decides whether state changed by comparing references (`Object.is`). Mutating an object or array keeps the same reference, so the change can be missed and you get hard-to-find bugs. Always replace: spread for adding, `filter` for removing, `map` for updating one item, and `{ ...prev, field: value }` for objects.',
      example: {
        lang: 'tsx',
        code: `setTodos(prev => prev.map(t => t.id === id ? { ...t, done: !t.done } : t)); // update
setTodos(prev => prev.filter(t => t.id !== id));                          // remove`,
      },
      docs: { title: 'React docs: Updating arrays in state', url: 'https://react.dev/learn/updating-arrays-in-state' },
    },
    {
      id: 'react-effect-1',
      prompt: 'How does the dependency array control when a `useEffect` runs?',
      options: [
        { text: 'No array: after every render. `[]`: once after mount. `[a, b]`: after mount and when `a` or `b` change', why: 'Correct. React compares each dependency with its previous value after every render.' },
        { text: 'No array: once after mount. `[]`: after every render. `[a, b]`: only when `a` and `b` both change', why: 'The first two are swapped, and a change in **either** dependency re-runs the effect.' },
        { text: 'No array: never. `[]`: once after mount. `[a, b]`: before each render where `a` or `b` changed', why: 'Without an array the effect runs after every render, and effects always run after rendering, not before.' },
        { text: 'The array only lists values for the cleanup; the effect itself still runs after every render', why: 'The array decides whether the effect re-runs. The cleanup runs before each re-run and on unmount.' },
      ],
      answer: 0,
      explanation:
        'Dependency array cheat sheet: omitted = after every render; `[]` = once after mount; `[a, b]` = after mount and whenever `a` or `b` change. List every reactive value (props, state, values derived from them) used inside the effect. The `react-hooks/exhaustive-deps` lint rule helps.',
      example: {
        lang: 'tsx',
        code: `useEffect(() => {
  document.title = \`\${count} new messages\`;
}, [count]); // after mount, then whenever count changes`,
      },
      docs: { title: 'React docs: useEffect', url: 'https://react.dev/reference/react/useEffect' },
    },
    {
      id: 'react-effect-2',
      prompt: 'What is the cleanup function for, and when does it run?',
      snippet: {
        lang: 'tsx',
        code: `useEffect(() => {
  const id = setInterval(tick, 1000);
  return () => clearInterval(id);
}, []);`,
      },
      options: [
        { text: 'It undoes the effect, and runs before the effect re-runs and when the component unmounts', why: 'Correct. Without it, intervals and subscriptions pile up or keep running after the component is gone.' },
        { text: 'It runs only once, when the whole app closes, to free memory used by all effects', why: 'It runs on unmount of this component and before every re-run of the effect.' },
        { text: 'It runs immediately after the effect, in the same tick, before the browser paints', why: 'React stores it and calls it later, before the next effect run or on unmount.' },
        { text: 'It is optional decoration that React calls for logging, with no real effect', why: 'Skipping cleanup causes memory leaks, duplicate listeners and state updates on unmounted components.' },
      ],
      answer: 0,
      explanation:
        'Always clean up timers, subscriptions, event listeners, sockets and in-flight requests (via `AbortController`). In development, React Strict Mode intentionally mounts, unmounts and re-mounts components so effects run twice. That is expected: it exposes missing cleanup. It does not happen in production.',
      docs: { title: 'React docs: Synchronizing with Effects', url: 'https://react.dev/learn/synchronizing-with-effects' },
    },
    {
      id: 'react-effect-3',
      prompt: 'Which is the better way to compute `fullName` from two state values?',
      options: [
        { text: 'Calculate it during render: `const fullName = first + \' \' + last;`', why: 'Correct. Derived values do not need state or effects.' },
        { text: 'Store it in state and sync it with a `useEffect` that watches `first` and `last`', why: 'This causes an extra render with a stale value and is more code. Effects are for syncing with external systems.' },
        { text: 'Store it in a `useRef`', why: 'Changing a ref does not re-render, so the UI would not update.' },
        { text: 'Compute it in a `setTimeout`', why: 'This introduces async timing bugs for something that can be computed instantly.' },
      ],
      answer: 0,
      explanation:
        '"You might not need an effect": do not use effects to compute values from props or state (calculate during render, with `useMemo` if it is truly expensive), and do not use effects to respond to user events (handle it in the event handler). Effects are for synchronizing with things outside React: network, subscriptions, timers, the DOM, third-party widgets.',
      docs: { title: 'React docs: You might not need an Effect', url: 'https://react.dev/learn/you-might-not-need-an-effect' },
    },
    {
      id: 'react-ref-1',
      prompt: 'What is true about `useRef`?',
      options: [
        { text: 'Changing `ref.current` does not re-render, and the value persists across renders', why: 'Correct. A ref is a mutable box React keeps for you.' },
        { text: 'Changing `ref.current` re-renders the component, just like calling a state setter', why: 'Refs are deliberately not reactive. Use state when the UI should update.' },
        { text: 'The ref resets to its initial value on every render, so it cannot hold data', why: 'The same ref object is returned on every render; only a local variable would reset.' },
        { text: 'Refs can only hold DOM elements, so other values have to go into state instead', why: 'Refs can hold any value: timer IDs, previous values, instances of third-party libraries.' },
      ],
      answer: 0,
      explanation:
        'Two main uses: (1) accessing DOM elements, for example to focus an input, measure size or scroll; (2) storing mutable values that are not shown on screen, such as timer IDs or the previous value of a prop. Rule: do not read or write `ref.current` during render (except for initialization), because it makes rendering unpredictable.',
      example: {
        lang: 'tsx',
        code: `const inputRef = useRef<HTMLInputElement>(null);
<input ref={inputRef} />
<button onClick={() => inputRef.current?.focus()}>Focus</button>`,
      },
      docs: { title: 'React docs: useRef', url: 'https://react.dev/reference/react/useRef' },
    },
    {
      id: 'react-memo-1',
      prompt: 'What is the difference between `useMemo` and `useCallback`?',
      options: [
        { text: '`useMemo` remembers a computed value; `useCallback` remembers a function so its identity stays stable', why: 'Correct. `useCallback(fn, deps)` is equivalent to `useMemo(() => fn, deps)`.' },
        { text: '`useMemo` is for class components, while `useCallback` does the same job in function components', why: 'Both are hooks, so both only work in function components.' },
        { text: '`useCallback` runs the function after every render, while `useMemo` runs it only once', why: 'It does not call the function at all. It returns the same function reference until dependencies change.' },
        { text: 'They make every component faster for free, so you should wrap everything in them', why: 'They have their own cost (comparing deps, memory, noise). Use them where they help.' },
      ],
      answer: 0,
      explanation:
        'Use them when (a) a calculation is genuinely expensive, or (b) you pass a function or object to a `React.memo` child, or into another hook\'s dependency array, where a new identity each render would defeat the optimization. Measure first. The React Compiler can add much of this memoization automatically.',
      docs: { title: 'React docs: useCallback', url: 'https://react.dev/reference/react/useCallback' },
    },
    {
      id: 'react-memo-2',
      prompt: 'A parent passes `onSelect={() => select(id)}` to a child wrapped in `React.memo`. The child still re-renders on every parent render. Why?',
      options: [
        { text: 'A new arrow function is created every render, so the prop never equals the previous one', why: 'Correct. `React.memo` compares props shallowly; a new function means a "changed" prop.' },
        { text: '`React.memo` only works with class components, so it has no effect on this child', why: '`React.memo` is designed for function components.' },
        { text: 'Children always re-render when they receive any function prop, memoized or not', why: 'Only if the function reference changes. A stable reference from `useCallback` lets memo skip.' },
        { text: 'Because `id` is a number, and numbers are compared by reference in React props', why: 'Primitive props compare fine. The issue is the inline function.' },
      ],
      answer: 0,
      explanation:
        'Fix it with `const handleSelect = useCallback(() => select(id), [id])` and pass `handleSelect`. This is the main legitimate use of `useCallback`. Without a memoized child (or a dependency array that uses the function), `useCallback` gives you nothing.',
      docs: { title: 'React docs: memo', url: 'https://react.dev/reference/react/memo' },
    },
    {
      id: 'react-context-1',
      prompt: 'What problem does Context solve, and what is its main caveat?',
      options: [
        { text: 'It avoids prop drilling; every consumer re-renders when the context value changes', why: 'Correct. Context suits rarely-changing data like theme, current user or locale.' },
        { text: 'It replaces all state management; it has no downsides', why: 'Frequent updates to a big context re-render every consumer. Use dedicated state libraries for fast-changing shared state.' },
        { text: 'It makes every component render faster, but it only works inside class components', why: 'Context is about sharing data, not speed, and works with `useContext` in function components.' },
        { text: 'It stores data in localStorage; it is synchronous', why: 'Context is in-memory React data, unrelated to localStorage.' },
      ],
      answer: 0,
      explanation:
        'Prop drilling means passing props through many components that do not use them, just to reach a deep child. Context lets any component in the subtree read the value directly. Tips: split contexts by concern, memoize the provider\'s value object, and reach for Zustand, Redux Toolkit or Jotai for frequently changing global client state.',
      example: {
        lang: 'tsx',
        code: `const ThemeContext = createContext<'light' | 'dark'>('light');

<ThemeContext.Provider value="dark"><App /></ThemeContext.Provider>

const theme = useContext(ThemeContext);`,
      },
      docs: { title: 'React docs: Passing data deeply with context', url: 'https://react.dev/learn/passing-data-deeply-with-context' },
    },
    {
      id: 'react-controlled-1',
      prompt: 'What makes an input "controlled"?',
      options: [
        { text: 'Its value comes from React state, and `onChange` updates that state', why: 'Correct. React state is the single source of truth.' },
        { text: 'It uses `defaultValue`, and its current value is read with a ref', why: 'That is an uncontrolled input: the DOM holds the value.' },
        { text: 'It has the `required` attribute, so the browser controls its value', why: 'Validation attributes are unrelated to controlled vs uncontrolled.' },
        { text: 'It sits inside a `<form>` element that manages all of its inputs', why: 'Both kinds can be inside forms.' },
      ],
      answer: 0,
      explanation:
        'Controlled inputs make it easy to validate on each keystroke, format input, or enable a button based on value. Uncontrolled inputs (via `defaultValue`, a ref, or `FormData` on submit) need less code and cause fewer re-renders, which suits simple forms. For large forms, React Hook Form (often with Zod) is common. Do not switch an input between controlled and uncontrolled (for example by passing `value={undefined}` first).',
      example: {
        lang: 'tsx',
        code: `// Controlled
const [email, setEmail] = useState('');
<input value={email} onChange={e => setEmail(e.target.value)} />

// Uncontrolled
<input name="email" defaultValue="" />`,
      },
      docs: { title: 'React docs: Controlling an input', url: 'https://react.dev/reference/react-dom/components/input#controlling-an-input-with-a-state-variable' },
    },
    {
      id: 'react-lift-1',
      prompt: 'Two sibling components need to show and change the same value. Where should the state live?',
      options: [
        { text: 'In their closest common parent, passed down as props with a callback to update it', why: 'Correct. This is called lifting state up.' },
        { text: 'Duplicated in each sibling, with effects that keep the two copies in sync', why: 'Two copies of the truth drift apart; syncing with effects is fragile.' },
        { text: 'In a global variable outside React that both siblings read and write', why: 'React does not know when a plain variable changes, so nothing re-renders.' },
        { text: 'In whichever sibling renders first, which then passes it to the other', why: 'Siblings cannot pass props to each other directly; data flows through the parent.' },
      ],
      answer: 0,
      explanation:
        'Keep state as low as possible, but high enough that everyone who needs it can get it. If lifting creates deep prop chains, consider composition (passing components as `children`) or context before reaching for a global store.',
      docs: { title: 'React docs: Sharing state between components', url: 'https://react.dev/learn/sharing-state-between-components' },
    },
    {
      id: 'react-custom-hook-1',
      prompt: 'Two components call the same custom hook `useToggle()`. Do they share state?',
      options: [
        { text: 'No: custom hooks share logic, not state; each call gets its own state', why: 'Correct. Each component calling the hook has independent state.' },
        { text: 'Yes, every component that calls the hook shares one state value', why: 'Hooks are called per component instance. To share state, lift it up or use context or a store.' },
        { text: 'Only if both components are rendered on the same page at once', why: 'Location on the page does not matter; each call is independent.' },
        { text: 'Only if the hook\'s name starts with `use`, which links the calls', why: 'The `use` prefix is a convention so linters can check hook rules. It does not create shared state.' },
      ],
      answer: 0,
      explanation:
        'Custom hooks are just functions that call other hooks, letting you reuse stateful logic: `useLocalStorage`, `useDebounce`, `useMediaQuery`, `useFetch`. Name them `useSomething` so the linter applies the Rules of Hooks to them.',
      example: {
        lang: 'tsx',
        code: `function useToggle(initial = false) {
  const [on, setOn] = useState(initial);
  const toggle = useCallback(() => setOn(v => !v), []);
  return [on, toggle] as const;
}`,
      },
      docs: { title: 'React docs: Reusing logic with custom Hooks', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks' },
    },
    {
      id: 'react-reducer-1',
      prompt: 'When is `useReducer` a better fit than `useState`?',
      options: [
        { text: 'When state has several related fields or update logic is complex', why: 'Correct. A reducer centralizes the "how state changes" rules in one pure function.' },
        { text: 'Whenever a component has more than one piece of state at all', why: 'Several independent `useState` calls are perfectly fine.' },
        { text: 'When you need state shared across the whole app without props', why: '`useReducer` is still local. Combine it with context, or use a store, for global sharing.' },
        { text: 'When you want the component to avoid re-renders on updates', why: 'Dispatching an action re-renders just like calling a setter.' },
      ],
      answer: 0,
      explanation:
        'A reducer takes the current state and an action and returns the next state: `(state, action) => newState`. Benefits: easy to test (pure function), all transitions visible in one place, and pairs well with discriminated unions for typed actions. Redux uses the same pattern at app scale.',
      docs: { title: 'React docs: Extracting state logic into a reducer', url: 'https://react.dev/learn/extracting-state-logic-into-a-reducer' },
    },
    {
      id: 'react-memo-3',
      prompt: 'What does the `react-hooks/exhaustive-deps` lint rule protect you from?',
      options: [
        { text: 'Effects and callbacks that keep reading values from an old render because a dependency is missing', why: 'Correct. A memoized function or effect only sees new values when it is re-created, which happens when a listed dependency changes.' },
        { text: 'Hooks that are called inside conditions or loops, which would break the call order React relies on', why: 'That is the `react-hooks/rules-of-hooks` rule. `exhaustive-deps` checks the contents of dependency arrays.' },
        { text: 'Components that re-render too often because they receive new object or function props each time', why: 'The rule does not look at props or re-render counts. Use the React DevTools Profiler to find those.' },
        { text: 'Dependency arrays that list too many values, which makes React compare them slowly on each render', why: 'Comparing dependencies is cheap. The rule mainly warns about values that are **missing**, because those cause stale data.' },
      ],
      answer: 0,
      explanation:
        'Every render has its own props and state. A memoized function only "sees" new values when it is re-created, which happens when a dependency changes. If you leave one out, it keeps reading the value from the render where it was created. Fixes: add the dependency, or avoid reading it (use the updater form `setCount(c => c + 1)` for updates, or a ref for "latest value" reads). Keep the lint rule on; it catches this.',
      example: {
        lang: 'tsx',
        code: `const [count, setCount] = useState(0);

// Bug: count is missing, so this always logs 0
const logCount = useCallback(() => {
  console.log(count);
}, []);

// Fix: list it
const logLatest = useCallback(() => {
  console.log(count);
}, [count]);`,
      },
      sayIt: 'Missing dependencies cause stale closures: the memoized function keeps seeing values from an old render, so I trust the exhaustive-deps lint rule.',
      docs: { title: 'React docs: Removing effect dependencies', url: 'https://react.dev/learn/removing-effect-dependencies' },
    },
    {
      id: 'react-memo-4',
      prompt: 'Why does this `useMemo` recalculate on every render?',
      snippet: {
        lang: 'tsx',
        code: `function ProductList({ items }: { items: Item[] }) {
  const options = { order: 'asc' };
  const sorted = useMemo(() => sortItems(items, options), [items, options]);
  // ...
}`,
      },
      options: [
        { text: '`options` is a new object each render, and dependencies are compared by reference (`Object.is`)', why: 'Correct. `{ order: \'asc\' }` is never the same object twice, so React sees a changed dependency every time.' },
        { text: '`useMemo` always recalculates when the component re-renders, whatever the dependencies', why: 'It skips the calculation when every dependency is the same as last time. Here one never is.' },
        { text: 'Arrays like `items` can never be used as dependencies, so the memo is always reset', why: 'They can. An array prop keeps its identity until the parent creates a new one.' },
        { text: 'Strings like `\'asc\'` break memoization because they are compared character by character', why: 'Strings compare by value. The problem is the object wrapping it.' },
      ],
      answer: 0,
      explanation:
        'React compares each dependency with `Object.is`, which for objects, arrays and functions means "the same reference". Fixes: move constants outside the component (`const OPTIONS = { order: \'asc\' }`), depend on primitives (`options.order`), or create the object inside the `useMemo` callback. The same trap breaks `useEffect` dependencies and `React.memo` props.',
      docs: { title: 'React docs: useMemo', url: 'https://react.dev/reference/react/useMemo' },
    },
    {
      id: 'react-memo-5',
      prompt: 'How do you decide whether a calculation is slow enough to wrap in `useMemo`?',
      options: [
        { text: 'Measure it (with `console.time` or the Profiler, ideally with CPU throttling); about 1 ms or more is worth it', why: 'Correct. Memoization has a cost too, so decide with numbers, not guesses.' },
        { text: 'Wrap every calculation in it, since `useMemo` has no cost of its own and can only make things faster', why: 'It costs memory, dependency comparisons and readability. For cheap work it can be slower than just recalculating.' },
        { text: 'Only memoize calculations that use `.map()` or `.filter()`, since loops are always slow', why: 'The method does not matter; the size of the data and the work per item do.' },
        { text: 'Measure only in development mode, which runs at the same speed as a production build', why: 'Development builds are slower and run extra checks. Confirm results in a production build.' },
      ],
      answer: 0,
      explanation:
        'The React docs suggest logging the time around the calculation, and memoizing if it takes about 1 ms or more. Remember your laptop is faster than many users\' phones, so test with CPU throttling. `useMemo` does not speed up the first render; it only skips repeated work on later renders when inputs did not change.',
      example: {
        lang: 'tsx',
        code: `console.time('filter');
const visible = filterTodos(todos, tab);
console.timeEnd('filter'); // filter: 0.15ms -> not worth memoizing`,
      },
      docs: { title: 'React docs: How to tell if a calculation is expensive', url: 'https://react.dev/reference/react/useMemo#how-to-tell-if-a-calculation-is-expensive' },
    },
    {
      id: 'react-memo-6',
      prompt: 'A developer creates a WebSocket with `useMemo(() => new WebSocket(url), [url])` so it is "only created once". What is wrong with that?',
      options: [
        { text: '`useMemo` is only a hint React may discard, and opening a connection is a side effect, not render work', why: 'Correct. Use an effect (with cleanup) for connections, and a ref or state for values that must truly persist.' },
        { text: 'Nothing; `useMemo` guarantees that the value is never recreated while `url` stays the same', why: 'The docs say React may discard the cache, for example during development or if a component suspends. Code must still work if it recalculates.' },
        { text: '`useMemo` cannot return objects, only primitive values such as strings, numbers and booleans', why: 'It can return any value. The problem is relying on it for correctness and running a side effect in it.' },
        { text: 'WebSockets can only be created in class components, inside the `componentDidMount` method', why: 'WebSockets work anywhere in the browser. The question is where in the React lifecycle to create them.' },
      ],
      answer: 0,
      explanation:
        'Treat `useMemo` and `useCallback` as optimizations: the app must behave the same if they are removed. The function you pass must be pure, because it runs during render. Things that connect, subscribe or set timers go in `useEffect` with a cleanup function. Values that must persist across renders without causing re-renders go in `useRef` (or `useState` with an initializer).',
      example: {
        lang: 'tsx',
        code: `useEffect(() => {
  const socket = new WebSocket(url);
  return () => socket.close();
}, [url]);`,
      },
      docs: { title: 'React docs: useMemo caveats', url: 'https://react.dev/reference/react/useMemo#caveats' },
    },
    {
      id: 'naming-1',
      prompt: 'Which naming follows common React conventions?',
      options: [
        { text: 'Component `UserCard`, hook `useUser`, prop `onSelect`, handler `handleSelect`, boolean `isOpen`', why: 'Correct. PascalCase components, `use` hooks, `on*` props, `handle*` handlers, `is/has` booleans.' },
        { text: 'Component `userCard`, hook `getUser`, prop `selectHandler`, handler `select`, boolean `open`', why: 'Lowercase JSX tags are treated as HTML elements, and hooks must start with `use` for the lint rules.' },
        { text: 'Component `USER_CARD`, hook `UseUser`, prop `ON_SELECT`, handler `SelectHandler`', why: 'SCREAMING_CASE is for constants; hooks start with lowercase `use`.' },
        { text: 'Any naming is fine, as long as the code works and the whole team understands it', why: 'Consistent names make code easier to scan, and React relies on some conventions (capitalized components, `use` prefix).' },
      ],
      answer: 0,
      explanation:
        'React treats `<userCard />` as an unknown HTML element because it starts with a lowercase letter. File names should match the main export (`UserCard.tsx`). Organize by feature (`features/blog/`) or by type, and keep styles and tests next to the component.',
      docs: { title: 'React docs: Hook names always start with use', url: 'https://react.dev/learn/reusing-logic-with-custom-hooks#hook-names-always-start-with-use' },
    },
    {
      id: 'components-1',
      prompt: 'Your `Card` component now has 25 props to cover every variation. What is a better design?',
      options: [
        { text: 'Composition: small building blocks (`Card`, `Card.Header`, `Card.Body`) and `children`', why: 'Correct. Fewer props, more flexibility, and each piece has a single responsibility.' },
        { text: 'Keep adding boolean props as new needs appear, so everything stays in one component', why: 'Prop explosion makes components hard to understand, test and change.' },
        { text: 'Copy the component for every page that needs something different and edit each copy', why: 'Duplicated components drift apart and multiply bugs.' },
        { text: 'Make all of the props `any`, so the component stays flexible for future variations', why: 'You lose type safety without solving the design problem.' },
      ],
      answer: 0,
      explanation:
        'Principles: single responsibility, composition over configuration, small typed props APIs with sensible defaults, and DRY without abstracting too early (wait until you see the pattern about three times). Bake accessibility and design tokens into shared components so every usage gets them for free.',
      docs: { title: 'React docs: Passing JSX as children', url: 'https://react.dev/learn/passing-props-to-a-component#passing-jsx-as-children' },
    },
  ],
};
