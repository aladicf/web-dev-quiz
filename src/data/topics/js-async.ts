import type { Topic } from '../types';

export const jsAsync: Topic = {
  slug: 'js-async',
  title: 'JavaScript: event loop, promises, async/await',
  blurb: 'Why single-threaded JavaScript does not block, and how async code is ordered.',
  questions: [
    {
      id: 'async-loop-1',
      prompt: 'What does the event loop do, and why does a promise callback run before a `setTimeout(fn, 0)` callback?',
      options: [
        { text: 'It runs one task, then empties the whole microtask queue (promises) before the next task (timers)', why: 'Correct. Promise callbacks are microtasks, and the microtask queue is always drained before the loop takes another timer or event task.' },
        { text: 'It runs callbacks strictly in the order they were registered, and promises usually register first', why: 'There is not one queue. Promise callbacks go into the microtask queue, which empties first no matter when the timer was set.' },
        { text: 'It runs promise callbacks on a separate thread, so they finish sooner than timers on the main one', why: 'Promise callbacks run on the same single main thread. They come first because of queue priority, not extra threads.' },
        { text: 'It checks timers only once per second, so any timer waits at least that long before it can run', why: 'Timers can fire after a few milliseconds. They wait for the current task and all microtasks, not a fixed second.' },
      ],
      answer: 0,
      explanation:
        'The event loop runs one task to completion (for example, the whole script). Then it drains the **microtask** queue completely (promise callbacks, `queueMicrotask`, `await` continuations). Only then does it take the next **macrotask** (timers, DOM events, network callbacks). A `0` ms timer means "as soon as possible after at least 0 ms", not "now".',
      example: {
        lang: 'js',
        code: `console.log('1');
setTimeout(() => console.log('2'), 0);
Promise.resolve().then(() => console.log('3'));
console.log('4');
// Logs: 1, 4, 3, 2`,
      },
      sayIt: 'JS has one call stack, but async work is delegated to the browser and comes back through queues. Promise callbacks take priority over timers.',
      docs: { title: 'MDN: JavaScript execution model', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Execution_model' },
    },
    {
      id: 'async-loop-2',
      prompt: 'JavaScript is single-threaded. Why does a `fetch` call not freeze the page while waiting for the network?',
      options: [
        { text: 'The browser (Web APIs) waits outside the call stack, then queues the callback when the response arrives', why: 'Correct. The JS thread hands slow work off and keeps running; the event loop delivers the result later.' },
        { text: 'JavaScript quietly starts a new thread for every `fetch`, and joins it back when the data is ready', why: 'Your JavaScript code still runs on one thread. The browser\'s networking happens in its own internals, not as extra JS threads.' },
        { text: '`fetch` does block the page, but network requests are so fast that users never notice the pause', why: 'Network requests can take seconds. If it blocked, the UI would freeze, which is exactly what does not happen.' },
        { text: 'Because `async` functions always run in parallel with each other on separate CPU cores', why: 'Async functions interleave on one thread; they do not run JavaScript in parallel. (Web Workers are the way to get real parallel JS.)' },
      ],
      answer: 0,
      explanation:
        'The call stack runs your code one frame at a time. Timers, network requests and DOM events are handled by the environment (browser Web APIs or Node\'s libuv). When they finish, their callbacks go into a queue. The event loop moves a queued callback onto the stack only when the stack is empty. This is why a long synchronous loop **does** freeze the page: nothing else can run until it ends.',
      docs: { title: 'MDN: Introducing asynchronous JavaScript', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Extensions/Async_JS/Introducing' },
    },
    {
      id: 'async-fetch-1',
      prompt: 'A `fetch` request gets a 404 response. What happens?',
      snippet: {
        lang: 'js',
        code: `try {
  const res = await fetch('/api/missing');
  console.log('A');
} catch {
  console.log('B');
}`,
      },
      options: [
        { text: 'It logs `\'A\'`: fetch resolves for any HTTP response, so you must check `res.ok`', why: 'Correct. A 404 or 500 is still a successful HTTP exchange from fetch\'s point of view.' },
        { text: 'It logs `\'B\'`: fetch rejects on 4xx and 5xx status codes, so `catch` runs', why: 'This is a very common assumption, but fetch only rejects on network failures (offline, DNS, CORS block, aborted).' },
        { text: 'It logs both, because the promise resolves first and then rejects on the 404', why: 'Only one branch can run here. Nothing in the `try` throws, so the `catch` is skipped.' },
        { text: 'It logs nothing at all, because the promise stays pending after an error status', why: 'The server answered, so the promise settles (it resolves).' },
      ],
      answer: 0,
      explanation:
        'Always check `res.ok` (true for status 200 to 299) or `res.status` and throw yourself. Libraries like axios do reject on error statuses, which is one reason people get confused when switching to plain fetch.',
      example: {
        lang: 'js',
        code: `const res = await fetch(url);
if (!res.ok) throw new Error('Request failed: ' + res.status);
const data = await res.json();`,
      },
      docs: { title: 'MDN: Using the Fetch API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch' },
    },
    {
      id: 'async-all-1',
      prompt: 'You need three independent API calls and want the fastest total time. Which is best?',
      options: [
        { text: '`const [a, b, c] = await Promise.all([getA(), getB(), getC()])`', why: 'All three start immediately and run concurrently. Total time is roughly the slowest single call.' },
        { text: '`const a = await getA(); const b = await getB(); const c = await getC();`', why: 'Each call waits for the previous one to finish. Total time is the sum of all three, even though they do not depend on each other.' },
        { text: 'Wrap each call in `setTimeout(..., 0)`', why: 'That only delays starting them and makes the results harder to collect. It does not make anything faster.' },
        { text: 'Use `Promise.race` on the three calls', why: '`race` gives you only the first result to settle and ignores the others. You need all three.' },
      ],
      answer: 0,
      explanation:
        'Sequential `await`s are correct when a call needs the result of the previous one. For independent calls, start them all and await them together. `Promise.all` rejects as soon as any one rejects (fail fast). If you want every result regardless of failures, use `Promise.allSettled`.',
      docs: { title: 'MDN: Promise.all()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/all' },
    },
    {
      id: 'async-combinators-1',
      prompt: 'Which promise helper waits for all promises and gives you each one\'s outcome, even if some fail?',
      options: [
        { text: '`Promise.allSettled`', why: 'Correct. It never rejects; you get `{ status: "fulfilled", value }` or `{ status: "rejected", reason }` for each.' },
        { text: '`Promise.all`', why: '`Promise.all` rejects immediately when the first promise rejects, and you lose the other results.' },
        { text: '`Promise.any`', why: '`any` resolves with the first **successful** promise. It only rejects if all of them fail.' },
        { text: '`Promise.race`', why: '`race` settles with whichever promise settles first, success or failure.' },
      ],
      answer: 0,
      explanation:
        'Quick map: `all` = all must succeed (fail fast). `allSettled` = wait for everything, report each. `race` = first to settle wins. `any` = first to succeed wins. `allSettled` is great for dashboards where one failing widget should not break the others.',
      docs: { title: 'MDN: Promise.allSettled()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise/allSettled' },
    },
    {
      id: 'async-return-1',
      prompt: 'What does an `async` function return?',
      snippet: {
        lang: 'js',
        code: `async function getNumber() {
  return 42;
}
const result = getNumber();`,
      },
      options: [
        { text: 'A promise that resolves to `42`', why: 'Correct. An async function always returns a promise, wrapping whatever you return.' },
        { text: 'The number `42`', why: 'You get `42` only after awaiting: `await getNumber()` or `getNumber().then(...)`.' },
        { text: '`undefined` until the function finishes', why: 'The promise is returned immediately and is already resolved here. There is no `undefined` placeholder.' },
        { text: 'A callback function', why: 'async/await is built on promises, not callbacks.' },
      ],
      answer: 0,
      explanation:
        'If an async function returns a value, its promise fulfills with that value. If it throws, its promise rejects with the error. This is why you can `try/catch` around `await` and why a forgotten `await` is a common bug: you end up with a promise object where you expected data.',
      docs: { title: 'MDN: async function', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function' },
    },
    {
      id: 'async-states-1',
      prompt: 'Which list correctly describes the states of a promise?',
      options: [
        { text: 'Pending, then either fulfilled or rejected (settled)', why: 'Correct. A promise settles once and its state can never change after that.' },
        { text: 'Waiting, running, done', why: 'Those are not promise states. A promise does not "run"; it represents a future result.' },
        { text: 'Pending, fulfilled, rejected, then back to pending for retries', why: 'A settled promise is final. Retrying means creating a new promise.' },
        { text: 'Resolved or unresolved', why: '"Resolved" is used loosely, but the official states are pending, fulfilled and rejected.' },
      ],
      answer: 0,
      explanation:
        'A promise is a placeholder for a value that will exist later. `.then()` handles fulfillment, `.catch()` handles rejection, and `.finally()` runs either way (useful for hiding a loading spinner). Every `.then()` returns a new promise, which is what makes chaining work.',
      docs: { title: 'MDN: Promise', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Promise' },
    },
    {
      id: 'async-error-1',
      prompt: 'What is wrong with this code?',
      snippet: {
        lang: 'js',
        code: `async function save(data) {
  try {
    api.post('/save', data); // returns a promise
  } catch (err) {
    showError(err);
  }
}`,
      },
      options: [
        { text: 'The promise is not awaited, so a rejection is never caught by this `try/catch`', why: 'Correct. Without `await`, the function moves on immediately and the rejection becomes an unhandled promise rejection.' },
        { text: 'You cannot use `try/catch` inside an async function; it only works in sync code', why: '`try/catch` with `await` is the standard way to handle errors in async functions.' },
        { text: '`catch` must be written as `.catch()` whenever the code inside uses promises', why: 'Both styles work. The problem is the missing `await`, not the syntax.' },
        { text: 'Nothing is wrong; the code is correct and catches every error that can happen', why: 'The `try` block finishes before the request completes, so errors from the request escape it.' },
      ],
      answer: 0,
      explanation:
        '`try/catch` only catches errors that happen while the `try` block is executing. A promise that rejects later is outside that window unless you `await` it. Linters (for example `@typescript-eslint/no-floating-promises`) can flag forgotten awaits automatically.',
      docs: { title: 'MDN: await', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/await' },
    },
    {
      id: 'async-microtask-2',
      prompt: 'What happens when an `async` function reaches an `await`?',
      options: [
        { text: 'It pauses there, returns a pending promise to its caller, and resumes later as a microtask', why: 'Correct. The caller keeps running, and the rest of the async function continues once the awaited value is ready and the stack is empty.' },
        { text: 'It blocks the whole thread until the awaited value is ready, like a synchronous sleep would', why: '`await` never blocks the thread. The caller, events and rendering keep running while the function is paused.' },
        { text: 'Nothing, unless the value is a promise; `await` on any other value is simply skipped over', why: 'Even `await null` pauses the function, and the rest runs later as a microtask. Other values are wrapped in a resolved promise.' },
        { text: 'It starts a new thread for the rest of the function so that both parts run at the same time', why: 'JavaScript does not create threads for `await`. The rest of the function is queued and runs later on the same thread.' },
      ],
      answer: 0,
      explanation:
        'An async function runs synchronously until its first `await`. At that point it returns a pending promise to the caller and schedules the rest of its body as a microtask. So the caller continues, and once the stack is empty the continuation runs.',
      example: {
        lang: 'js',
        code: `async function run() {
  console.log('A');
  await null;
  console.log('B');
}
run();
console.log('C');
// Logs: A, C, B`,
      },
      docs: { title: 'MDN: Microtask guide', url: 'https://developer.mozilla.org/en-US/docs/Web/API/HTML_DOM_API/Microtask_guide' },
    },
    {
      id: 'async-abort-1',
      prompt: 'A search box fires a request on every keystroke. Responses can arrive out of order and show stale results. What is a good fix?',
      options: [
        { text: 'Cancel the previous request with an `AbortController` (or ignore stale responses), and debounce the input', why: 'Correct. This handles race conditions and also reduces the number of requests.' },
        { text: 'Use `setTimeout` to wait 2 seconds before showing any result, so the latest response wins', why: 'Responses can still arrive out of order; you only added a delay for the user.' },
        { text: 'Switch from `fetch` to `XMLHttpRequest`, which always returns responses in the order they were sent', why: 'The transport is not the problem. Both have the same race condition.' },
        { text: 'Make the request synchronous, so each keystroke waits for the previous response to arrive', why: 'Synchronous requests freeze the page and are deprecated in browsers.' },
      ],
      answer: 0,
      explanation:
        'This is a classic race condition. `fetch(url, { signal })` accepts an `AbortSignal`; calling `controller.abort()` cancels the request and rejects its promise with an `AbortError`. In React, abort in the effect cleanup. Libraries like TanStack Query handle this for you.',
      example: {
        lang: 'tsx',
        code: `useEffect(() => {
  const controller = new AbortController();
  fetch(\`/api/search?q=\${query}\`, { signal: controller.signal })
    .then(r => r.json())
    .then(setResults)
    .catch(err => { if (err.name !== 'AbortError') setError(err); });
  return () => controller.abort();
}, [query]);`,
      },
      docs: { title: 'MDN: AbortController', url: 'https://developer.mozilla.org/en-US/docs/Web/API/AbortController' },
    },
    {
      id: 'async-debounce-1',
      prompt: 'What is the difference between debounce and throttle?',
      options: [
        { text: 'Debounce waits until events stop for a set time; throttle runs at most once per interval', why: 'Correct. Debounce suits search inputs; throttle suits scroll or resize handlers.' },
        { text: 'They are the same technique under two different names, used by different libraries', why: 'They behave differently: debounce can delay forever while events keep coming; throttle guarantees regular runs.' },
        { text: 'Debounce runs on every single event, while throttle only skips the very first event', why: 'Neither describes the behavior. Both reduce how often a function runs, in different ways.' },
        { text: 'Throttle waits until the user stops for a while, while debounce limits the call rate', why: 'This is reversed.' },
      ],
      answer: 0,
      explanation:
        'Debounce: "run once the user pauses for 300 ms" (search-as-you-type, autosave). Throttle: "run at most every 100 ms while it keeps happening" (scroll position, drag, resize). Both are implemented with closures holding a timer ID or last-run timestamp, which ties back to the closures topic.',
      example: {
        lang: 'js',
        code: `function debounce(fn, ms) {
  let id;
  return (...args) => {
    clearTimeout(id);
    id = setTimeout(() => fn(...args), ms);
  };
}`,
      },
      docs: { title: 'MDN: Debounce', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Debounce' },
    },
  ],
};
