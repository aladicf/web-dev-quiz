import type { Topic } from '../types';

// Based on the Next.js "Getting started" guides for fetching data, mutating data,
// caching and revalidating (Cache Components model, Next.js 16).
export const nextjsData: Topic = {
  slug: 'nextjs-data',
  title: 'Next.js: data fetching, caching and mutations',
  blurb: 'Fetching and streaming data, Server Actions, Cache Components (`use cache`, `cacheLife`, `cacheTag`) and revalidation.',
  questions: [
    // --- Fetching data ---------------------------------------------------------
    {
      id: 'next-data-fetch-default-1',
      prompt: 'Two Server Components on the same page call `fetch(\'https://api.example.com/user\')` with identical options. With Cache Components, what happens?',
      options: [
        { text: 'Identical calls are memoized into one request during that render, but the result is not cached for later requests', why: 'Correct. Request memoization lets each component fetch what it needs without prop drilling; caching across requests needs `\'use cache\'`.' },
        { text: 'Each call makes its own network request, and both responses are cached forever for every later request', why: 'Identical `fetch` calls in one render are deduplicated, and `fetch` is not cached across requests by default.' },
        { text: 'The second call throws an error because that URL was already requested once during the render', why: 'Duplicate requests are allowed and simply share one result.' },
        { text: 'The response is cached in the browser\'s localStorage and reused on the next visit to the page', why: 'This all happens on the server while rendering.' },
      ],
      answer: 0,
      explanation:
        'The docs say `fetch` requests are not cached by default and block rendering until they finish. You then choose: cache the result with `\'use cache\'`, or wrap the component in `<Suspense>` so fresh data streams in at request time. Memoization only covers one render pass. For ORM or database calls, which are not `fetch`, use `React.cache` to get the same deduplication.',
      docs: { title: 'Next.js docs: Fetching data', url: 'https://nextjs.org/docs/app/getting-started/fetching-data' },
    },
    {
      id: 'next-data-parallel-1',
      prompt: 'This page takes as long as both requests added together. How do you make them run at the same time?',
      snippet: {
        lang: 'tsx',
        code: `export default async function Page({ params }: PageProps<'/artist/[username]'>) {
  const { username } = await params;
  const artist = await getArtist(username);
  const albums = await getAlbums(username);
  return <ArtistView artist={artist} albums={albums} />;
}`,
      },
      options: [
        { text: 'Start both calls first, then `await Promise.all([artistData, albumsData])`', why: 'Correct. A request starts when the function is called, so starting both before awaiting runs them in parallel.' },
        { text: 'Move each `await` into its own `useEffect`', why: 'Effects only run in Client Components and after render, which makes things slower and moves fetching to the browser.' },
        { text: 'Nothing; Next.js automatically runs awaits in one component in parallel', why: 'Layouts and pages render in parallel, but `await`s written one after another inside one component are still sequential.' },
        { text: 'Add `\'use client\'` so the browser fetches them', why: 'That gives up server rendering and still creates a waterfall if the awaits stay sequential.' },
      ],
      answer: 0,
      explanation:
        'This is a request waterfall: `getAlbums` waits for `getArtist` even though it does not need its result. If one request in `Promise.all` fails, the whole thing fails. Use `Promise.allSettled` when you want the other results anyway. When a request genuinely depends on another (you need the artist ID first), make the first one fast or cached, and stream the dependent part with `<Suspense>`.',
      example: {
        lang: 'tsx',
        code: `const artistData = getArtist(username);
const albumsData = getAlbums(username);
const [artist, albums] = await Promise.all([artistData, albumsData]);`,
      },
      sayIt: 'Sequential awaits that do not depend on each other create a waterfall, so I start both requests and await them together with Promise.all.',
      docs: { title: 'Next.js docs: Parallel data fetching', url: 'https://nextjs.org/docs/app/getting-started/fetching-data#parallel-data-fetching' },
    },
    {
      id: 'next-data-react-cache-1',
      prompt: 'The layout and the page both call `getUser(id)`, which queries the database through an ORM. How do you avoid running the query twice per request?',
      options: [
        { text: 'Wrap it in `cache` from `react`, so calls with the same arguments in one request share a result', why: 'Correct. `React.cache` gives non-`fetch` data access the same per-request deduplication that `fetch` gets automatically.' },
        { text: 'Store the user in a module-level variable so every later call in the process reuses it', why: 'Module scope is shared by every request on that server, so one user\'s data could leak to another.' },
        { text: 'Pass the user down through React Context from the layout, so the page can read it from there', why: 'Server Components cannot use Context, and the docs recommend fetching where the data is needed instead.' },
        { text: 'Use `React.cache`, because it shares one result across all users and requests for an hour', why: 'It is scoped to the current request only. Each request gets its own memoization.' },
      ],
      answer: 0,
      explanation:
        '`React.cache` is request memoization, not a data cache: nothing is shared between requests. To keep a result across requests, use `\'use cache\'`. A related pattern is **preloading**: call the deduplicated function without `await` early (for example `void getItem(id)`) so the request starts before other blocking work, then call it again where the data is used.',
      example: {
        lang: 'ts',
        code: `import { cache } from 'react';

export const getUser = cache(async (id: string) => {
  return db.query.users.findFirst({ where: eq(users.id, id) });
});`,
      },
      docs: { title: 'React docs: cache', url: 'https://react.dev/reference/react/cache' },
    },
    {
      id: 'next-data-use-1',
      prompt: 'A Server Component starts loading posts and a Client Component needs to show them. Which pattern streams the data without blocking the page?',
      options: [
        { text: 'Pass the un-awaited `getPosts()` promise as a prop and read it with `use()` inside `<Suspense>`', why: 'Correct. The fallback shows while the promise resolves, and the rest of the page is not blocked.' },
        { text: 'Pass the `getPosts` function itself to the Client Component as a prop and call it there', why: 'Regular functions cannot be passed from Server to Client Components because they are not serializable.' },
        { text: 'Await the posts in the Server Component, then hand them to a `useEffect` in the client', why: 'Awaiting first blocks rendering until the data arrives, and the effect adds nothing.' },
        { text: 'None; Client Components can never receive data that was loaded on the server', why: 'They can receive serializable props, including promises.' },
      ],
      answer: 0,
      explanation:
        'The docs list two ways to get data into Client Components: React\'s `use` API with a promise from the server, or a client library like SWR or React Query (which have their own caching). To share one promise with many Client Components, put it in Context instead of drilling props.',
      example: {
        lang: 'tsx',
        code: `// page.tsx (Server Component)
const posts = getPosts(); // no await
return (
  <Suspense fallback={<div>Loading...</div>}>
    <Posts posts={posts} />
  </Suspense>
);

// posts.tsx
'use client';
export function Posts({ posts }: { posts: Promise<Post[]> }) {
  const allPosts = use(posts);
  // ...
}`,
      },
      docs: { title: 'React docs: use', url: 'https://react.dev/reference/react/use' },
    },
    {
      id: 'next-data-loading-layout-1',
      prompt: '`app/dashboard/` has a `loading.tsx`. Its `layout.tsx` awaits `cookies()`. Navigating to `/dashboard` hangs with no loading state. Why?',
      options: [
        { text: '`loading.tsx` wraps only the page below it, so uncached work in the same segment\'s layout blocks navigation', why: 'Correct. Wrap that access in its own `<Suspense>`, or move the data fetching into the page where `loading.tsx` covers it.' },
        { text: '`loading.tsx` only works in development; in production builds the router ignores it', why: 'It works in production too. It is placed inside the layout, so it cannot cover the layout\'s own work.' },
        { text: '`cookies()` is not allowed in layouts, so the layout waits forever for a value that never arrives', why: 'Layouts can read cookies. The issue is that this access sits outside any Suspense boundary.' },
        { text: 'The file must be named `loading.js`, because Next.js does not pick up `loading.tsx` files', why: 'Both extensions work.' },
      ],
      answer: 0,
      explanation:
        '`loading.tsx` is nested inside `layout.tsx` and automatically wraps `page.tsx` in a `<Suspense>` boundary. Anything the layout itself awaits is outside that boundary. With Cache Components, Next.js flags this during development and build instead of letting it slip into production. The docs generally prefer `<Suspense>` placed close to the uncached or runtime data, because it is more granular than a whole-page `loading.tsx`.',
      docs: { title: 'Next.js docs: loading.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/loading' },
    },

    // --- Mutating data ---------------------------------------------------------
    {
      id: 'next-actions-1',
      prompt: 'What is a Server Action?',
      options: [
        { text: 'An async function marked `\'use server\'` that runs on the server, called from forms or event handlers', why: 'Correct. "Server Function" is the broader term; one used for a mutation, such as a form submission, is called a Server Action.' },
        { text: 'A Redux action that is dispatched on the server and then synced into the client store', why: 'Server Actions are a React/Next.js feature, unrelated to Redux.' },
        { text: 'A scheduled job, configured in `next.config.js`, that runs server code on a cron timer', why: 'Scheduled jobs are a hosting/platform concern, not Server Actions.' },
        { text: 'A browser API for background sync that retries failed requests when the user is back online', why: 'Server Actions run on your server, not in the browser.' },
      ],
      answer: 0,
      explanation:
        'Server Actions remove the need to hand-write an API route for simple mutations: `<form action={createPost}>`. They are invoked with `POST` requests, and Next.js can return the updated UI and new data in one round trip. Security: they are reachable by direct POST requests, not just through your UI, so treat them like public API endpoints. Validate input and check authentication and authorization inside every action.',
      example: {
        lang: 'ts',
        code: `'use server';

export async function deletePost(formData: FormData) {
  const session = await auth();
  if (!session?.user) throw new Error('Unauthorized');
  // Verify the user owns this post before deleting
}`,
      },
      sayIt: 'A Server Action is a public POST endpoint in disguise, so I validate input and check auth inside every one.',
      docs: { title: 'Next.js docs: Mutating data', url: 'https://nextjs.org/docs/app/getting-started/mutating-data' },
    },
    {
      id: 'next-actions-client-1',
      prompt: 'How do you use a Server Function from a Client Component?',
      options: [
        { text: 'Put it in a separate `\'use server\'` file and import it, or receive it as a prop from a Server Component', why: 'Correct. Server Functions cannot be defined inside Client Components, but they can be imported or passed in.' },
        { text: 'Write it inline in the Client Component with `\'use server\'` at the top of the function', why: 'Inline `\'use server\'` functions only work inside Server Components.' },
        { text: 'Call the database directly from the Client Component, since it already runs on the server too', why: 'Client Components run in the browser, so this would expose credentials and query logic.' },
        { text: 'You cannot; Server Functions only work inside Server Components and never in client code', why: 'Client Components can call them from forms, event handlers and effects.' },
      ],
      answer: 0,
      explanation:
        '`\'use server\'` at the top of a file marks every export as a Server Function. In a Client Component you can use them with `<form action={...}>`, `<button formAction={...}>`, an `onClick` handler, or `useEffect` (for example to count a view on mount). In Client Components, form submissions made before JavaScript loads are queued and given hydration priority.',
      example: {
        lang: 'tsx',
        code: `// app/actions.ts
'use server';
export async function createPost(formData: FormData) { /* ... */ }

// app/ui/button.tsx
'use client';
import { createPost } from '@/app/actions';
export function Button() {
  return <button formAction={createPost}>Create</button>;
}`,
      },
      docs: { title: 'Next.js docs: Mutating data', url: 'https://nextjs.org/docs/app/getting-started/mutating-data' },
    },
    {
      id: 'next-actions-redirect-1',
      prompt: 'After creating a post, users land on `/posts` but do not see the new post. What is the bug?',
      snippet: {
        lang: 'ts',
        code: `'use server';
export async function createPost(formData: FormData) {
  await db.post.create({ data: parse(formData) });
  redirect('/posts');
  revalidatePath('/posts');
}`,
      },
      options: [
        { text: '`redirect` throws to end the action, so `revalidatePath` after it never runs; revalidate first', why: 'Correct. Code after `redirect()` does not execute.' },
        { text: '`revalidatePath` only works in Route Handlers, so calling it inside a Server Action does nothing', why: 'It works in Server Functions too. Here it is simply never reached.' },
        { text: '`redirect` cannot be used in Server Actions, so the user is sent to `/posts` before the save', why: 'It can, and this is the recommended way to navigate after a mutation.' },
        { text: 'The database call must not be awaited, because awaiting it makes the action return too early', why: 'Awaiting it is correct; you want the write to finish before redirecting.' },
      ],
      answer: 0,
      explanation:
        '`redirect` (from `next/navigation`) works by throwing an exception that Next.js handles. Anything after it is skipped, so revalidate first. The same applies to `notFound()`. A related rule: do not wrap `redirect` in a `try/catch` that swallows the exception.',
      example: {
        lang: 'ts',
        code: `revalidatePath('/posts');
redirect('/posts');`,
      },
      docs: { title: 'Next.js docs: redirect', url: 'https://nextjs.org/docs/app/api-reference/functions/redirect' },
    },
    {
      id: 'next-actions-progressive-1',
      prompt: 'A Server Component renders `<form action={createPost}>`. What happens if the user submits before the JavaScript has loaded, or with JavaScript disabled?',
      options: [
        { text: 'The form still submits and the action runs, because Server Action forms work without JavaScript', why: 'Correct. A form posting to the server is plain HTML behaviour, so it works without client JavaScript.' },
        { text: 'Nothing happens until hydration finishes, because the submit handler is attached by JavaScript', why: 'That is the risk with `onClick` handlers. Forms in Server Components submit even without JavaScript.' },
        { text: 'The browser shows an error page, because the action URL only exists once React has loaded', why: 'The form submits normally.' },
        { text: 'The data is kept in localStorage and sent automatically once the JavaScript has loaded', why: 'There is no client-side queue in this case; the browser submits the form to the server.' },
      ],
      answer: 0,
      explanation:
        'This is a big advantage of using real `<form>` elements: they work on slow connections and before hydration. For pending UI, `useActionState` returns `[state, action, pending]`; use `pending` to disable the button or show a spinner. `useFormStatus` gives the same pending information to a submit button inside the form.',
      example: {
        lang: 'tsx',
        code: `'use client';
const [state, action, pending] = useActionState(createPost, null);
return (
  <form action={action}>
    <button disabled={pending}>{pending ? 'Saving...' : 'Save'}</button>
  </form>
);`,
      },
      docs: { title: 'Next.js docs: Forms', url: 'https://nextjs.org/docs/app/guides/forms' },
    },
    {
      id: 'next-actions-sequential-1',
      prompt: 'A Client Component calls three Server Functions at the same time to load data for a dashboard. Why is that a poor fit?',
      options: [
        { text: 'They are meant for mutations, and the client runs them one at a time, so the calls do not run in parallel', why: 'Correct. Fetch data in Server Components, or do the parallel work inside one Server Function or a Route Handler.' },
        { text: 'Server Functions cannot return data to the client, so the dashboard would receive nothing back', why: 'They can return data. They are just not designed for parallel reads.' },
        { text: 'Each Server Function call reloads the whole page, so the dashboard flickers three times on load', why: 'They do not cause a full page reload.' },
        { text: 'Server Functions only accept `FormData`, so they cannot take the dashboard\'s filter values', why: 'Called from a form they receive `FormData`, but you can also call them with your own arguments.' },
      ],
      answer: 0,
      explanation:
        'The docs describe Server Functions as being for server-side mutations: the client dispatches and awaits them sequentially, and they always use `POST`. For reading data, the better tools are async Server Components (with `Promise.all` for parallel requests), streaming with `<Suspense>`, or a client library like SWR or React Query talking to a Route Handler.',
      docs: { title: 'Next.js docs: Mutating data', url: 'https://nextjs.org/docs/app/getting-started/mutating-data' },
    },

    // --- Cache Components ------------------------------------------------------
    {
      id: 'next-cache-what-1',
      prompt: 'What changes when Cache Components (`cacheComponents: true`) is enabled in Next.js 16?',
      options: [
        { text: 'Nothing is cached until you opt in with `\'use cache\'`; each route gets a static shell, dynamic parts stream in', why: 'Correct. Caching becomes explicit, and Partial Prerendering is the default way pages render.' },
        { text: 'Everything is cached automatically, and you opt out page by page with a `dynamic` export at the top', why: 'It is the other way round: nothing is cached unless you mark it with `\'use cache\'`.' },
        { text: 'Rendered components are cached in the browser\'s localStorage and reused on the user\'s next visit', why: 'Cached output lives on the server and CDN (plus the router cache in the browser), not in localStorage.' },
        { text: 'Every component becomes a Client Component, so that its output can be cached in the browser', why: 'It is mostly about Server Components and server data. `\'use client\'` is unrelated.' },
      ],
      answer: 0,
      explanation:
        'Cache Components shipped in Next.js 16.0.0, and new `create-next-app` projects enable it by default (together with Partial Prefetching). You mark anything that should be reused with `\'use cache\'`, on a file, component or async function. Anything else that waits for data or the request goes inside a `<Suspense>` boundary. That tells Next.js which parts of the page can be prerendered and which arrive at request time. Apps without it follow the "previous model" of caching, which has its own docs page.',
      example: {
        lang: 'ts',
        code: `// next.config.ts
const nextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
};
export default nextConfig;`,
      },
      sayIt: 'With Cache Components, caching is explicit: dynamic by default, cached with use cache, and every page gets a static shell with dynamic holes streamed in through Suspense.',
      docs: { title: 'Next.js docs: cacheComponents', url: 'https://nextjs.org/docs/app/api-reference/config/next-config-js/cacheComponents' },
    },
    {
      id: 'next-cache-directive-1',
      prompt: 'What does this function do with Cache Components enabled?',
      snippet: {
        lang: 'ts',
        code: `import { cacheLife, cacheTag } from 'next/cache';

export async function getPosts() {
  'use cache';
  cacheLife('hours');
  cacheTag('posts');
  return db.post.findMany();
}`,
      },
      options: [
        { text: 'Caches the result by function and arguments, refreshes it per the `hours` profile, and tags it `posts`', why: 'Correct. `\'use cache\'` turns on caching, `cacheLife` sets how long, and `cacheTag` names it for invalidation.' },
        { text: 'Runs the query in the browser and stores the result separately for each user\'s session', why: 'It runs on the server, and the cached entry is shared by everyone who calls it with the same arguments.' },
        { text: 'Turns the function into a Server Action that Client Components can call whenever they need fresh posts', why: 'Server Actions use `\'use server\'`. `\'use cache\'` is about caching results.' },
        { text: 'Re-runs the query every hour on a timer and stores it, even when nobody visits the page', why: 'There is no background timer. Entries go stale over time and are refreshed when requested after that.' },
      ],
      answer: 0,
      explanation:
        'Arguments and values captured from the surrounding scope become part of the cache key, so `getPost(\'a\')` and `getPost(\'b\')` are separate entries. The docs advise pairing every `\'use cache\'` with a `cacheLife`; without one, the `default` profile applies. `\'use cache\'` at the top of a file caches every exported function in it. It also works at the top of an async component, which caches UI rather than just data.',
      docs: { title: 'Next.js docs: use cache', url: 'https://nextjs.org/docs/app/api-reference/directives/use-cache' },
    },
    {
      id: 'next-cache-life-1',
      prompt: 'In `cacheLife`, what do `stale`, `revalidate` and `expire` mean?',
      options: [
        { text: '`stale`: how long the client may reuse it; `revalidate`: when the server refreshes it; `expire`: when it is too old to serve', why: 'Correct. Together they describe stale-while-revalidate behaviour.' },
        { text: 'They are three names for the same number of seconds, kept only for backwards compatibility', why: 'They control different things and usually have different values, for example `hours` is 5m / 1h / 1d.' },
        { text: '`stale` marks database rows as outdated, `revalidate` re-queries them, and `expire` deletes the rows', why: 'It only affects cached output, never your data source.' },
        { text: '`revalidate` re-runs the function on a fixed timer, even with no traffic; the other two only affect the client', why: 'Revalidation happens when the entry is requested after that time, not on a schedule.' },
      ],
      answer: 0,
      explanation:
        'Built-in profiles (stale / revalidate / expire): `default` 5m / 15m / never, `seconds` 30s / 1s / 60s, `minutes` 5m / 1m / 1h, `hours` 5m / 1h / 1d, `days` 5m / 1d / 1w, `weeks` 5m / 1w / 30d, `max` 5m / 30d / 1y. You can also pass an object in seconds, like `cacheLife({ stale: 3600, revalidate: 7200, expire: 86400 })`. Gotcha: a "short-lived" cache (the `seconds` profile, `revalidate: 0`, or `expire` under 5 minutes) is left out of the prerendered shell and becomes a dynamic hole.',
      docs: { title: 'Next.js docs: cacheLife', url: 'https://nextjs.org/docs/app/api-reference/functions/cacheLife' },
    },
    {
      id: 'next-cache-suspense-1',
      prompt: 'With Cache Components on, a page awaits `cookies()` at its top level, and the dev overlay shows a "blocking-route" insight. What is the right fix?',
      options: [
        { text: 'Move the cookie-reading part into a component inside `<Suspense>`, and use `\'use cache\'` for shared data', why: 'Correct. The rest of the page can then be prerendered as the static shell, and only the personalized part waits for the request.' },
        { text: 'Make the whole page dynamic, so that nothing is prerendered, which also makes the insight go away', why: 'That throws away the static shell for the entire page just because one part needs the request.' },
        { text: 'Wrap the `await cookies()` call in `try/catch` so that the blocking error is handled', why: 'It is not a runtime exception to catch. Next.js needs to know where the dynamic boundary is.' },
        { text: 'Read the cookie in a `useEffect` inside a Client Component, after the page has loaded', why: 'That hides the warning, but you lose server rendering, add client JavaScript and show a flash of empty content.' },
      ],
      answer: 0,
      explanation:
        'Under Cache Components, everything that waits on uncached data or runtime APIs (`cookies`, `headers`, `searchParams`, `params`) must either be cached or sit inside a `<Suspense>` boundary. The fallback then becomes part of the static shell. Unlike the previous model, reading `cookies()` no longer makes the whole route dynamic, only that boundary. Note that `<Suspense>` alone does not make something dynamic: a component that only does synchronous work still completes during prerendering.',
      example: {
        lang: 'tsx',
        code: `export default function Page() {
  return (
    <>
      <ProductDetails /> {/* 'use cache' inside: part of the static shell */}
      <Suspense fallback={<CartSkeleton />}>
        <CartCount /> {/* reads cookies(): streamed at request time */}
      </Suspense>
    </>
  );
}`,
      },
      docs: { title: 'Next.js docs: Caching', url: 'https://nextjs.org/docs/app/getting-started/caching' },
    },
    {
      id: 'next-cache-cookies-1',
      prompt: 'What is wrong with this cached function?',
      snippet: {
        lang: 'ts',
        code: `async function getCart() {
  'use cache';
  const session = (await cookies()).get('session')?.value;
  return db.cart.findBySession(session);
}`,
      },
      options: [
        { text: 'A `\'use cache\'` scope must not read `cookies()`; read it outside and pass the value in as an argument', why: 'Correct. Arguments become part of the cache key, so each session gets its own entry and data never leaks between users.' },
        { text: 'Nothing is wrong; Next.js automatically adds the cookie value to the cache key for each user', why: 'It does not. A shared cache that silently depended on cookies could serve one user\'s cart to another, so runtime APIs belong outside the cached scope.' },
        { text: '`cookies()` is synchronous, so the `await` in front of it is the bug that breaks the cache', why: 'In recent Next.js versions `cookies()` returns a promise, so awaiting it is correct. The problem is calling it inside the cached scope.' },
        { text: 'Database calls cannot be cached at all, so the function has to run again on every request', why: 'Caching database reads is one of the main uses of `\'use cache\'`.' },
      ],
      answer: 0,
      explanation:
        'Two documented options: (1) read the runtime value outside and pass it in as an argument, for example `<Cart sessionId={sessionId} />` where `Cart` uses `\'use cache\'`; (2) `\'use cache: private\'`, a variant that may read cookies, headers or `searchParams` directly. Its results are kept only in the browser, never in the shared server cache. The underlying rule: never let one user\'s data leak to another through a shared cache.',
      docs: { title: 'Next.js docs: use cache: private', url: 'https://nextjs.org/docs/app/api-reference/directives/use-cache-private' },
    },
    {
      id: 'next-cache-random-1',
      prompt: 'With Cache Components, a Server Component renders `Date.now()` and Next.js flags it. What are the two correct fixes?',
      options: [
        { text: 'Per request: `await connection()` in `<Suspense>`; shared until revalidation: compute it in `\'use cache\'`', why: 'Correct. Next.js makes you choose explicitly whether a changing value is per request or cached.' },
        { text: 'Replace `Date.now()` with `performance.now()`, which Next.js does allow during prerendering', why: '`performance.now()` is treated as telemetry. It is meant for logging and metrics, not for rendered output.' },
        { text: 'Wrap the call in `try/catch`, so the prerender error is caught and the page still renders fine', why: 'Nothing throws at runtime. Next.js needs to know if the value belongs in the prerendered shell.' },
        { text: 'Move it into a `useEffect` in every case, so that it only ever runs in the browser after load', why: 'That can work for purely client-side values, but it skips the server and is not what the guide recommends.' },
      ],
      answer: 0,
      explanation:
        '`Math.random()`, `Date.now()` and `crypto.randomUUID()` give a different value each time, so it is unclear whether a prerendered page should contain one. `connection()` (from `next/server`) says "wait for a real request". Predictable work, such as module imports, pure calculations and synchronous file reads at module scope, is prerendered automatically. An `await readFile()` inside a component counts as uncached data and needs `\'use cache\'` or `<Suspense>`.',
      example: {
        lang: 'tsx',
        code: `import { connection } from 'next/server';

async function RequestId() {
  await connection();
  return <span>{crypto.randomUUID()}</span>;
}
// <Suspense fallback={null}><RequestId /></Suspense>`,
      },
      docs: { title: 'Next.js docs: connection', url: 'https://nextjs.org/docs/app/api-reference/functions/connection' },
    },
    {
      id: 'next-cache-shell-1',
      prompt: 'A layout does `const { slug } = await params` at the top, and almost nothing on the page gets prerendered. How do you get a bigger static shell?',
      options: [
        { text: 'Pass the `params` promise down and `await` it in a component inside `<Suspense>`, so the layout stays static', why: 'Correct. The docs call this pushing async work deeper in the tree.' },
        { text: 'Remove `params` from the layout and hard-code the slug, so the route no longer depends on it', why: 'That breaks the dynamic route.' },
        { text: 'Add `\'use client\'` to the layout, so it renders in the browser and stops blocking prerendering', why: 'That makes it a Client Component without fixing what blocks prerendering, and ships more JavaScript.' },
        { text: 'Wrap the whole `<html>` element in `<Suspense>`, so the entire document can stream in later', why: 'Then the static shell would be little more than a fallback, which is the opposite of the goal.' },
      ],
      answer: 0,
      explanation:
        'Whatever is awaited above a Suspense boundary blocks everything below it from being prerendered. Await runtime values (`params`, `searchParams`, `cookies`) as deep and as late as possible, inside the smallest component that needs them. For dynamic routes, `generateStaticParams` prerenders known values at build time. Unknown values get the reusable "App Shell" first, and are then filled in and cached for the next visitor (ISR).',
      docs: { title: 'Next.js docs: Caching', url: 'https://nextjs.org/docs/app/getting-started/caching' },
    },
    {
      id: 'next-cache-remote-1',
      prompt: 'On a serverless host, a `\'use cache\'` component that sits behind request data seems to recompute often. Why, and what can help?',
      options: [
        { text: 'Its cache lives in memory per instance, and serverless instances are short-lived; `\'use cache: remote\'` shares it', why: 'Correct. The docs add that a remote cache only pays off when the hit rate is high.' },
        { text: '`\'use cache\'` does not work on serverless hosts at all, so the component is never actually cached there', why: 'It works. The default store is just per instance and short-lived there.' },
        { text: 'Add `cacheLife(\'max\')`, which keeps the entry in memory forever, even across new instances', why: 'A longer lifetime does not help if the instance holding the memory goes away.' },
        { text: 'Switch to `React.cache`, which shares one result between all servers and every request', why: '`React.cache` only lasts for one request.' },
      ],
      answer: 0,
      explanation:
        'Cached output can live in three places: (1) prerendered output (HTML plus the RSC payload) on disk or durable storage behind a CDN; (2) the shared store, which is in memory per instance by default, or a durable cache handler with `\'use cache: remote\'`; (3) the browser, kept fresh for the `stale` window. `\'use cache: private\'` results live only there. A new deploy starts with empty prerenders and an empty in-memory store.',
      docs: { title: 'Next.js docs: use cache: remote', url: 'https://nextjs.org/docs/app/api-reference/directives/use-cache-remote' },
    },
    {
      id: 'next-cache-ppr-1',
      prompt: 'A product page shows product details (the same for everyone) and a cart count (per user, from cookies). With Cache Components, how is it served?',
      options: [
        { text: 'A static shell with the product details is sent instantly, and the cart count streams into its `<Suspense>` slot', why: 'Correct. This is Partial Prerendering: static and dynamic content on one page, without making the whole page dynamic.' },
        { text: 'The whole page becomes dynamic because one of its components reads cookies on every request', why: 'That was the previous model. Now only the part inside the Suspense boundary is dynamic.' },
        { text: 'The whole page is static and prerendered, so every user sees the same cached cart count', why: 'Cookie-dependent parts are rendered per request, so each user gets their own count.' },
        { text: 'The browser makes a second API request for the cart count after the rest of the page has finished loading', why: 'No extra client request is needed. The dynamic part streams in the same HTTP response.' },
      ],
      answer: 0,
      explanation:
        'Partial Prerendering (PPR) is the default with Cache Components. The static shell (HTML for direct visits, the RSC payload for client navigation) can be served from a CDN, which helps TTFB and LCP. The Suspense fallback, such as a skeleton, is part of the shell and is replaced when the dynamic content arrives. Keep fallbacks the same size as the final content to avoid layout shift (CLS). Crawlers that need `<head>` metadata get a fully rendered page instead of a stream.',
      sayIt: 'Partial Prerendering means one fast static shell plus small dynamic holes, so one personalized widget does not make the whole page slow.',
      docs: { title: 'Next.js docs: Caching', url: 'https://nextjs.org/docs/app/getting-started/caching' },
    },

    // --- Revalidating ----------------------------------------------------------
    {
      id: 'next-cache-invalidate-1',
      prompt: 'A Server Action creates a blog post. Cached data is tagged `posts`. The author should see the new post immediately after submitting. What should the action call?',
      options: [
        { text: '`updateTag(\'posts\')`, which expires the cached data immediately so the next read gets fresh data', why: 'Correct. `updateTag` is for read-your-own-writes and can only be used in Server Actions.' },
        { text: '`revalidateTag(\'posts\', \'max\')`, which always blocks the action until the fresh data is ready', why: 'With `\'max\'` it is stale-while-revalidate: stale content is served while fresh content loads in the background, so the author may briefly see the old list.' },
        { text: '`refresh()` from `next/cache`', why: '`refresh()` refreshes the current page in the client router, but it does not revalidate tagged data.' },
        { text: 'Nothing; Server Actions clear every cache automatically', why: 'Next.js does not know which cached data your mutation affected. You tell it with tags or paths.' },
      ],
      answer: 0,
      explanation:
        'Comparison from the docs. `updateTag(tag)`: Server Actions only, expires immediately, for read-your-own-writes; it also refreshes the calling route and invalidates the matching client cache entries. `revalidateTag(tag, \'max\')`: Server Actions and Route Handlers, stale-while-revalidate, for background refreshes. `revalidatePath(\'/posts\')`: invalidates everything cached for a route when you do not know the tags; prefer tags when you can because they are more precise.',
      example: {
        lang: 'ts',
        code: `'use server';
import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';

export async function createPost(formData: FormData) {
  await db.post.create({ data: parsePost(formData) });
  updateTag('posts');
  redirect('/posts');
}`,
      },
      docs: { title: 'Next.js docs: updateTag', url: 'https://nextjs.org/docs/app/api-reference/functions/updateTag' },
    },
    {
      id: 'next-cache-webhook-1',
      prompt: 'Your headless CMS calls a webhook (a Route Handler) when an editor publishes. Product pages use `cacheTag(\'products\')` with `cacheLife(\'max\')`. What should the Route Handler call?',
      options: [
        { text: '`revalidateTag(\'products\', \'max\')`', why: 'Correct. It works in Route Handlers and refreshes in the background, while visitors keep getting the cached page.' },
        { text: '`updateTag(\'products\')`', why: '`updateTag` can only be used in Server Actions, not Route Handlers.' },
        { text: 'Redeploy the whole site', why: 'That works but is slow and unnecessary; on-demand revalidation exists for this.' },
        { text: 'Lower `cacheLife` to `seconds` so the page is always fresh', why: 'That gives up caching and pulls the content out of the static shell, when you know exactly when the content changes.' },
      ],
      answer: 0,
      explanation:
        'This is the docs\' recommended setup for CMS content: no time-based expiry, a tag plus a long `cacheLife` such as `max` so the page stays in the static shell, and a webhook that calls `revalidateTag` when content changes. The second argument sets how long stale content may be served while fresh content is generated; `\'max\'` gives the longest window. Always protect the webhook with a secret so strangers cannot trigger it.',
      example: {
        lang: 'ts',
        code: `// app/api/revalidate/route.ts
import { revalidateTag } from 'next/cache';

export async function POST(request: Request) {
  if (request.headers.get('x-secret') !== process.env.REVALIDATE_SECRET) {
    return new Response('Unauthorized', { status: 401 });
  }
  revalidateTag('products', 'max');
  return Response.json({ revalidated: true });
}`,
      },
      sayIt: 'For CMS content I cache with a tag and a long lifetime, and the CMS webhook calls revalidateTag when an editor publishes.',
      docs: { title: 'Next.js docs: revalidateTag', url: 'https://nextjs.org/docs/app/api-reference/functions/revalidateTag' },
    },
  ],
};
