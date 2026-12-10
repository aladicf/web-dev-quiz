import type { Topic } from '../types';

// TanStack Query v5 (React). Option and status names changed in v5:
// `gcTime` (was `cacheTime`), status `pending` (was `loading`),
// `placeholderData: keepPreviousData` (was `keepPreviousData: true`).
export const tanstackQuery: Topic = {
  slug: 'tanstack-query',
  title: 'TanStack Query (React Query)',
  blurb: 'Server state on the client: queries and keys, caching and staleness, refetching, mutations, optimistic updates, pagination and Next.js.',
  questions: [
    // --- Why and how -------------------------------------------------------------
    {
      id: 'tq-what-1',
      prompt: 'What problem does TanStack Query mainly solve?',
      options: [
        { text: 'Managing server state on the client: fetching, caching, deduplicating and refreshing remote data', why: 'Correct. It replaces hand-written `useEffect` + `useState` fetching with a cache that knows when data is stale.' },
        { text: 'Replacing `useState` for all UI state, such as whether a modal or a dropdown is open', why: 'Local UI state still belongs in `useState`, Context or a client store. TanStack Query is for data owned by a server.' },
        { text: 'Making HTTP requests, as a lower-level replacement for `fetch` or for Axios', why: 'It does not make requests itself. You give it a `queryFn` that uses `fetch`, Axios or any promise.' },
        { text: 'Rendering React components on the server and sending the finished HTML to the browser', why: 'That is the job of frameworks like Next.js. TanStack Query can work with SSR, but it is a client data cache.' },
      ],
      answer: 0,
      explanation:
        '**Server state** is different from UI state: someone else owns it, it can change without you knowing, and it needs fetching, caching, refetching and invalidation. Hand-written effects usually get some of that wrong: race conditions, duplicate requests, no caching, no retry, stale data after mutations. TanStack Query handles these with sensible defaults and also gives you loading and error states, background refetching and DevTools.',
      sayIt: 'TanStack Query manages server state: it caches responses by key, deduplicates requests, refetches stale data in the background, and keeps the UI in sync after mutations.',
      docs: { title: 'TanStack Query: Overview', url: 'https://tanstack.com/query/latest/docs/framework/react/overview' },
    },
    {
      id: 'tq-usequery-1',
      prompt: 'What are the two essential options of `useQuery`?',
      snippet: {
        lang: 'tsx',
        code: `const { data, error, isPending } = useQuery({
  queryKey: ['todos'],
  queryFn: fetchTodos,
});`,
      },
      options: [
        { text: '`queryKey`, a unique array identifying the data in the cache, and `queryFn`, which returns a promise', why: 'Correct. The key is the cache address; the function knows how to get the data.' },
        { text: '`url` and `method`, which describe the HTTP request that the query should send', why: 'TanStack Query does not know about URLs. Your `queryFn` decides how to fetch.' },
        { text: '`state` and `setState`, the same pair that `useState` returns, but kept in the shared query cache', why: 'Those belong to `useState`. The query returns `data` and status flags instead.' },
        { text: '`onSuccess` and `onError`, the callbacks that receive the result of the request', why: 'In v5 these callbacks were removed from `useQuery`. React to `data` and `error` directly, or use them on mutations.' },
      ],
      answer: 0,
      explanation:
        'The app needs a `QueryClient` passed to a `<QueryClientProvider>` at the top of the tree. `useQuery` returns the data plus status: `status` is `\'pending\' | \'error\' | \'success\'`, with helpers like `isPending`, `isError`, `isSuccess` and `isFetching`. The `queryFn` receives a context with the `queryKey` and an `AbortSignal`, which you can pass to `fetch` so cancelled queries abort their requests.',
      docs: { title: 'TanStack Query: Queries', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/queries' },
    },
    {
      id: 'tq-keys-1',
      prompt: 'A component shows one todo by ID. After switching from ID 1 to ID 2, it still shows todo 1. What is the likely bug?',
      snippet: {
        lang: 'tsx',
        code: `useQuery({
  queryKey: ['todo'],
  queryFn: () => fetchTodo(id),
});`,
      },
      options: [
        { text: 'The query key does not include `id`, so both IDs share one cache entry; use `[\'todo\', id]`', why: 'Correct. Every variable the `queryFn` depends on must be part of the key.' },
        { text: '`fetchTodo` must be called with `await` inside `useQuery`, or it returns stale data', why: 'Returning the promise is enough. The problem is the cache key.' },
        { text: 'TanStack Query caches every result forever and never fetches the same query again', why: 'It refetches by key and staleness. Here the key never changes, so it never knows it needs different data.' },
        { text: 'Query keys must be plain strings, not arrays, so the `id` part is being ignored', why: 'In current versions query keys are always arrays.' },
      ],
      answer: 0,
      explanation:
        'Think of the key like a dependency array: when it changes, the query automatically fetches (or reads the cache) for the new key. Keys are hashed deterministically, so object property order does not matter: `[\'todos\', { status, page }]` works well. Structure keys from general to specific (`[\'todos\']`, `[\'todos\', \'list\', filters]`, `[\'todos\', \'detail\', id]`) so you can invalidate a whole group at once. The ESLint plugin `@tanstack/eslint-plugin-query` can flag missing dependencies in keys.',
      docs: { title: 'TanStack Query: Query keys', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/query-keys' },
    },
    {
      id: 'tq-stale-gc-1',
      prompt: 'What is the difference between `staleTime` and `gcTime`?',
      options: [
        { text: '`staleTime`: how long data stays fresh (default 0); `gcTime`: how long unused data is kept (default 5 min)', why: 'Correct. Stale data is still shown; it is just refetched in the background when a trigger happens.' },
        { text: 'They are the same setting under two different names, and the older one is only kept for compatibility', why: 'They control different things: freshness vs memory cleanup.' },
        { text: '`staleTime` deletes data from the cache when it expires, and `gcTime` then refetches it', why: 'Roughly the reverse. `gcTime` removes inactive data; `staleTime` decides when it should be refetched.' },
        { text: '`gcTime` is how long a single request may take before it times out and the query fails', why: 'TanStack Query has no request timeout option. `gcTime` is about garbage-collecting unused cache entries.' },
      ],
      answer: 0,
      explanation:
        'Default `staleTime: 0` means data is stale right away. It is still shown instantly from the cache, but triggers like mounting a new component, refocusing the window or reconnecting refetch it in the background. That is the **stale-while-revalidate** pattern. Raise `staleTime` (for example 60 seconds) for data that changes slowly, to avoid unnecessary requests. `gcTime` was called `cacheTime` before v5. "Inactive" means no component is currently using that query.',
      sayIt: 'staleTime controls when data needs refetching, gcTime controls when unused data is removed; the default staleTime of zero means show the cache instantly and refresh in the background.',
      docs: { title: 'TanStack Query: Caching examples', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/caching' },
    },
    {
      id: 'tq-refetch-1',
      prompt: 'Users notice a network request every time they switch back to the browser tab. Why, and how do you reduce it?',
      options: [
        { text: '`refetchOnWindowFocus` refetches stale queries by default; give the query a sensible `staleTime`', why: 'Correct. With `staleTime: 0`, data is always stale, so every refocus triggers a background refetch.' },
        { text: 'It is a known bug in TanStack Query that refetches every query on each tab switch', why: 'It is a deliberate default: it keeps data fresh when users come back to a tab after a while.' },
        { text: 'The browser re-runs all of the page\'s JavaScript each time the tab gets focus again', why: 'It does not. TanStack Query listens for the visibility change and refetches stale queries.' },
        { text: 'Set `gcTime: 0`, so that cached data is removed right away and the query stops refetching on focus', why: 'That only removes unused data sooner and would cause more fetching, not less.' },
      ],
      answer: 0,
      explanation:
        'Default refetch triggers for stale queries: a new component mounts using the query (`refetchOnMount`), the window regains focus (`refetchOnWindowFocus`), and the network reconnects (`refetchOnReconnect`). You can also poll with `refetchInterval`. Failed queries retry 3 times with exponential backoff by default on the client. Most "too many requests" complaints are solved by choosing a `staleTime` that matches how often the data really changes.',
      docs: { title: 'TanStack Query: Window focus refetching', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/window-focus-refetching' },
    },
    {
      id: 'tq-status-1',
      prompt: 'What is the difference between `isPending` and `isFetching`?',
      options: [
        { text: '`isPending`: there is no data yet; `isFetching`: a request is running, including background refetches', why: 'Correct. Show a skeleton for `isPending`, and at most a small spinner for `isFetching`.' },
        { text: 'They always have the same value; `isFetching` is just an older name for `isPending`', why: 'During a background refetch, `isPending` is false (data exists) while `isFetching` is true.' },
        { text: '`isFetching` means the last request failed with an error, while `isPending` means it is still running', why: 'Failure is `isError` (with the details in `error`).' },
        { text: '`isPending` means a mutation is running, while `isFetching` is only for queries', why: 'Mutations have their own `isPending`, but for queries it means "no data yet".' },
      ],
      answer: 0,
      explanation:
        'Since v5, `status` describes the data (`pending`, `error`, `success`), while `fetchStatus` describes the request (`fetching`, `paused`, `idle`). These are separate because a query can have data and be refetching, or be waiting offline (`paused`). `isLoading` is now `isPending && isFetching`, meaning the first load is actually in progress. Replacing the whole page with a spinner on every background refetch is a common UX mistake.',
      docs: { title: 'TanStack Query: Background fetching indicators', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/background-fetching-indicators' },
    },
    {
      id: 'tq-fetch-errors-1',
      prompt: 'The API returns `404`, but the query shows `isSuccess` with weird data and never retries. Why?',
      snippet: {
        lang: 'ts',
        code: `queryFn: () => fetch(\`/api/todos/\${id}\`).then(res => res.json())`,
      },
      options: [
        { text: '`fetch` does not reject on HTTP errors; the `queryFn` must check `res.ok` and throw', why: 'Correct. TanStack Query only knows about failures through a rejected promise or a thrown error.' },
        { text: 'TanStack Query ignores 404 responses by design and treats them as empty data', why: 'It does not look at HTTP statuses at all. It only sees whether the promise resolves or rejects.' },
        { text: '`res.json()` always throws on a 404, and the library hides that error from you', why: 'Many APIs return a JSON error body with a 404, so this resolves with that body as if it were the data.' },
        { text: 'Automatic retries only work with Axios, not with requests made through `fetch`', why: 'Retries work for any rejected promise. Axios just rejects on 4xx/5xx by default, which `fetch` does not.' },
      ],
      answer: 0,
      explanation:
        '`fetch` only rejects on network failures. A `404` or `500` resolves normally with `res.ok === false`. Always throw in your fetch helper. Then `error` and `isError` work, retries happen, and error boundaries can catch it (with `throwOnError` or `useSuspenseQuery`). You may not want to retry 4xx errors at all; `retry` can be a function that checks the error.',
      example: {
        lang: 'ts',
        code: `async function fetchTodo(id: string, signal?: AbortSignal) {
  const res = await fetch(\`/api/todos/\${id}\`, { signal });
  if (!res.ok) throw new Error(\`Request failed: \${res.status}\`);
  return res.json() as Promise<Todo>;
}`,
      },
      docs: { title: 'TanStack Query: Query functions', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/query-functions' },
    },
    {
      id: 'tq-dedupe-1',
      prompt: 'Three components on the same page call `useQuery({ queryKey: [\'user\'], queryFn: fetchUser })`. How many requests are made?',
      options: [
        { text: 'One. Queries with the same key share a cache entry and one in-flight request', why: 'Correct. You can use the query wherever the data is needed instead of drilling props.' },
        { text: 'Three, one per component, because each `useQuery` call sends its own request', why: 'Identical keys are deduplicated while a request is in flight.' },
        { text: 'Zero, until one of the components calls `refetch()` by hand to load the user', why: 'Queries fetch automatically when a component using them mounts (unless `enabled: false`).' },
        { text: 'It depends on how many times each of the three components re-renders', why: 'Re-renders do not trigger new fetches. Fetching is driven by the key, staleness and triggers.' },
      ],
      answer: 0,
      explanation:
        'This is why a common pattern is a custom hook per resource, for example `function useUser() { return useQuery({ queryKey: [\'user\'], queryFn: fetchUser }) }`, used wherever you need it. The cache is the single source of truth. Avoid copying query data into `useState` or a global store: the copy goes stale and gets out of sync with the cache.',
      docs: { title: 'TanStack Query: Caching examples', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/caching' },
    },
    {
      id: 'tq-dependent-1',
      prompt: 'You need the user\'s ID from one query before you can fetch their projects. How do you write the second query?',
      options: [
        { text: 'Pass `enabled: !!userId` so it waits for the ID, and include `userId` in its query key', why: 'Correct. The query stays idle until `enabled` becomes true, then fetches automatically.' },
        { text: 'Call `useQuery` for the projects inside an `if (userId)` block in the component', why: 'Hooks cannot be called conditionally (Rules of Hooks). `enabled` exists for this.' },
        { text: 'Fetch the projects inside the first query\'s `onSuccess` callback and store them', why: '`onSuccess` was removed from queries in v5, and chaining requests that way bypasses the cache.' },
        { text: 'Use `setTimeout` to delay the second query until the first one has probably finished', why: 'Timing guesses are unreliable. `enabled` waits for the actual value.' },
      ],
      answer: 0,
      explanation:
        'While disabled, the query has `status: \'pending\'` and `fetchStatus: \'idle\'`. Keep in mind that dependent queries are sequential by nature, a waterfall. If the backend can return both in one request, or the ID is already known, avoid the dependency. With TypeScript, `queryFn: userId ? () => fetchProjects(userId) : skipToken` is a type-safe alternative to `enabled`.',
      example: {
        lang: 'tsx',
        code: `const { data: user } = useQuery({ queryKey: ['user', email], queryFn: () => getUser(email) });
const userId = user?.id;

const { data: projects } = useQuery({
  queryKey: ['projects', userId],
  queryFn: () => getProjects(userId!),
  enabled: !!userId,
});`,
      },
      docs: { title: 'TanStack Query: Dependent queries', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/dependent-queries' },
    },

    // --- Mutations ----------------------------------------------------------------
    {
      id: 'tq-mutation-1',
      prompt: 'After adding a todo with a mutation, the list still shows the old data. What is the standard fix?',
      options: [
        { text: 'In the mutation\'s `onSuccess`, call `queryClient.invalidateQueries({ queryKey: [\'todos\'] })`', why: 'Correct. Invalidation tells the cache which data your change affected.' },
        { text: 'Reload the page with `window.location.reload()` after the mutation has finished', why: 'That throws away all state and cache, which is the opposite of what a data cache is for.' },
        { text: 'Nothing; mutations update every query that uses the same data automatically', why: 'TanStack Query cannot know which queries a mutation affects. You tell it with invalidation or `setQueryData`.' },
        { text: 'Send the POST request with `useQuery` instead of `useMutation`, so the cache updates', why: 'Queries are for reading and may run many times. Writes belong in `useMutation`, which runs only when you call `mutate`.' },
      ],
      answer: 0,
      explanation:
        '`useMutation({ mutationFn })` gives you `mutate` (or `mutateAsync`), plus `isPending`, `isError`, `isSuccess` and `variables`. Invalidation matches key prefixes, so `[\'todos\']` also invalidates `[\'todos\', \'list\', { page: 2 }]`. If the server returns the updated item, you can write it into the cache with `queryClient.setQueryData` instead of refetching. Returning the `invalidateQueries` promise from `onSuccess` keeps the mutation pending until the refetch finishes.',
      example: {
        lang: 'tsx',
        code: `const queryClient = useQueryClient();
const addTodo = useMutation({
  mutationFn: (title: string) => postTodo(title),
  onSuccess: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),
});

<button onClick={() => addTodo.mutate('Buy milk')} disabled={addTodo.isPending}>Add</button>`,
      },
      sayIt: 'Reads are queries and writes are mutations; after a mutation I invalidate the affected query keys so the cache refetches fresh data.',
      docs: { title: 'TanStack Query: Invalidation from mutations', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations' },
    },
    {
      id: 'tq-optimistic-1',
      prompt: 'You want a "like" to show instantly, before the server responds. What are the steps of an optimistic update with the cache?',
      options: [
        { text: '`onMutate`: cancel queries, save old data, `setQueryData`; `onError`: restore it; `onSettled`: invalidate', why: 'Correct. Cancel, snapshot, update, roll back on error, re-sync at the end.' },
        { text: 'Update the cache with the new value in `onSuccess` only, once the server has confirmed that it worked', why: 'That is after the server responds, so it is not optimistic.' },
        { text: 'Skip the server call entirely and only update the cache, since the server is too slow', why: 'Then the change is lost on the next refetch or reload.' },
        { text: 'It is not possible; TanStack Query has no way to change cached data before a response', why: 'They are a documented pattern, with two variants: updating the cache, or rendering from the mutation\'s `variables`.' },
      ],
      answer: 0,
      explanation:
        'Cancelling in-flight queries stops an older response from overwriting your optimistic value. The value you return from `onMutate` is passed as context to `onError` for the rollback. A simpler v5 variant for a single component: do not touch the cache, and render the pending item from `mutation.variables` while `isPending` (for example, greyed out). Optimistic UI suits actions that almost always succeed, like likes and toggles. Avoid it for payments.',
      example: {
        lang: 'ts',
        code: `onMutate: async (newTodo) => {
  await queryClient.cancelQueries({ queryKey: ['todos'] });
  const previous = queryClient.getQueryData<Todo[]>(['todos']);
  queryClient.setQueryData<Todo[]>(['todos'], (old = []) => [...old, newTodo]);
  return { previous };
},
onError: (_err, _newTodo, context) => {
  queryClient.setQueryData(['todos'], context?.previous);
},
onSettled: () => queryClient.invalidateQueries({ queryKey: ['todos'] }),`,
      },
      docs: { title: 'TanStack Query: Optimistic updates', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/optimistic-updates' },
    },

    // --- Lists -------------------------------------------------------------------
    {
      id: 'tq-pagination-1',
      prompt: 'In a paginated table, the whole table flashes to a loading state every time you click "Next page". How do you keep showing the current page until the next one arrives?',
      options: [
        { text: 'Put the page in the query key and set `placeholderData: keepPreviousData`', why: 'Correct. The previous page stays visible (with `isPlaceholderData: true`) while the new key fetches.' },
        { text: 'Use one query key for all pages so the cache entry is never replaced', why: 'Then every page overwrites the same cache entry, and going back would refetch or show the wrong page.' },
        { text: 'Set `gcTime: Infinity` so that old pages are never removed from the cache', why: 'That keeps old pages in memory, but a page you have not visited yet still has no data.' },
        { text: 'Use `useEffect` to copy the old page\'s data into state before each fetch', why: 'TanStack Query has a built-in option for this; copying cache data into state goes stale.' },
      ],
      answer: 0,
      explanation:
        'Each page is its own cache entry (`[\'projects\', page]`), so going back to a page you have seen is instant. `keepPreviousData` is imported from `@tanstack/react-query`; in v4 this was the `keepPreviousData: true` option. Use `isPlaceholderData` to disable the "Next" button or dim the table while the real page loads. You can also prefetch the next page with `queryClient.prefetchQuery`.',
      example: {
        lang: 'tsx',
        code: `const { data, isPlaceholderData } = useQuery({
  queryKey: ['projects', page],
  queryFn: () => fetchProjects(page),
  placeholderData: keepPreviousData,
});`,
      },
      docs: { title: 'TanStack Query: Paginated queries', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/paginated-queries' },
    },
    {
      id: 'tq-infinite-1',
      prompt: 'Which hook fits a "Load more" or infinite-scroll feed, and what does it need?',
      options: [
        { text: '`useInfiniteQuery` with `initialPageParam` and `getNextPageParam`, which gives `data.pages`', why: 'Correct. All loaded pages live in one cache entry, and `getNextPageParam` computes the cursor for the next one.' },
        { text: 'A separate `useQuery` call for each page, created inside a loop over the page numbers', why: 'Calling hooks in a loop with a changing count breaks the Rules of Hooks.' },
        { text: '`useMutation`, called each time the user scrolls close to the bottom of the feed\'s list', why: 'Loading more items is a read, not a write. Mutations do not cache results for reading.' },
        { text: '`useQuery` with a short `refetchInterval`, so that new items keep appearing over time', why: 'That polls the same data on a timer; it does not load the next page.' },
      ],
      answer: 0,
      explanation:
        '`getNextPageParam(lastPage)` returns the next cursor, or `undefined` or `null` when there are no more pages, which makes `hasNextPage` false. Render with `data.pages.flatMap(p => p.items)`. Check `isFetchingNextPage` to show a spinner at the bottom. Combine with an `IntersectionObserver` sentinel element (or a "Load more" button, which is more accessible and keyboard-friendly) to trigger `fetchNextPage`.',
      example: {
        lang: 'tsx',
        code: `const { data, fetchNextPage, hasNextPage, isFetchingNextPage } = useInfiniteQuery({
  queryKey: ['feed'],
  queryFn: ({ pageParam }) => fetchFeed(pageParam),
  initialPageParam: 0,
  getNextPageParam: (lastPage) => lastPage.nextCursor ?? undefined,
});`,
      },
      docs: { title: 'TanStack Query: Infinite queries', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/infinite-queries' },
    },

    // --- Setup and Next.js -------------------------------------------------------
    {
      id: 'tq-provider-1',
      prompt: 'In a Next.js App Router app, where should the `QueryClient` be created?',
      options: [
        { text: 'In a Client Component provider with `useState(() => new QueryClient())`, so it is stable and not shared', why: 'Correct. A client at module level on the server could leak cached data between users\' requests.' },
        { text: 'At module level in a shared file, and imported everywhere on both the server and the client', why: 'On the server, module scope is shared across requests, so one user\'s data could end up in another user\'s render.' },
        { text: 'Inside the provider component body without `useState`: `const client = new QueryClient()`', why: 'That creates a new, empty cache on every render, throwing away all cached data.' },
        { text: 'In a Server Component, and then passed to `<QueryClientProvider>` as a prop from there', why: 'A `QueryClient` is a class instance and cannot be serialized across the server/client boundary. The provider must be a Client Component.' },
      ],
      answer: 0,
      explanation:
        'The provider file needs `\'use client\'` because it uses context. A common setup sets a default `staleTime` above 0 (for example 60 seconds) when using SSR. Otherwise data rendered on the server would be refetched immediately on the client. Add `@tanstack/react-query-devtools` in development to inspect cache entries, their keys and stale state.',
      example: {
        lang: 'tsx',
        code: `'use client';
export function Providers({ children }: { children: React.ReactNode }) {
  const [queryClient] = useState(
    () => new QueryClient({ defaultOptions: { queries: { staleTime: 60 * 1000 } } }),
  );
  return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
}`,
      },
      docs: { title: 'TanStack Query: Advanced server rendering', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr' },
    },
    {
      id: 'tq-nextjs-1',
      prompt: 'In a Next.js App Router project, when does TanStack Query add the most value over fetching in Server Components?',
      options: [
        { text: 'For interactive client data: polling, infinite scroll, filters without navigation, optimistic mutations', why: 'Correct. Server Components cover initial, mostly-read data well; TanStack Query shines for data that changes while the user interacts.' },
        { text: 'For every piece of data in the app, including static marketing content, blog posts and the footer', why: 'Static or mostly-read data is simpler and faster to fetch in Server Components, with no client JavaScript.' },
        { text: 'Never; TanStack Query does not work with the App Router or with Server Components', why: 'It works with the App Router through a Client Component provider, and supports server prefetching and hydration.' },
        { text: 'Only for reading environment variables and config values on the client side', why: 'That has nothing to do with data fetching libraries.' },
      ],
      answer: 0,
      explanation:
        'You can combine the two: prefetch on the server with `queryClient.prefetchQuery(...)`, pass `dehydrate(queryClient)` to `<HydrationBoundary state={...}>`, and client components calling `useQuery` with the same key start with that data instead of a loading state. Then TanStack Query takes over refetching and mutations on the client. The trade-off: one more library and client JavaScript, in exchange for a powerful client cache where the UI needs one.',
      sayIt: 'I fetch mostly-static data in Server Components and use TanStack Query for interactive client data like infinite lists, polling and optimistic mutations, optionally prefetched on the server and hydrated.',
      docs: { title: 'TanStack Query: Advanced server rendering', url: 'https://tanstack.com/query/latest/docs/framework/react/guides/advanced-ssr' },
    },
  ],
};
