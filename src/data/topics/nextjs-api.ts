import type { Topic } from '../types';

// Based on the Next.js docs for error handling, Route Handlers, Proxy and
// "Ensuring instant navigations" (Cache Components model, Next.js 16).
export const nextjsApi: Topic = {
  slug: 'nextjs-api',
  title: 'Next.js: Route Handlers, Proxy, errors and instant navigation',
  blurb: 'Building APIs with `route.ts`, request Proxy, expected errors vs error boundaries, and making navigations instant.',
  questions: [
    // --- Error handling --------------------------------------------------------
    {
      id: 'next-error-expected-1',
      prompt: 'A Server Action fails validation ("Title is required"). How do the Next.js docs recommend handling this expected error?',
      options: [
        { text: 'Return it from the action as a value (like `{ message }`) and show it with `useActionState`', why: 'Correct. Expected errors are part of normal operation, so they are modeled as return values, not thrown.' },
        { text: 'Throw an `Error` from the action so that `error.tsx` replaces the page with its fallback', why: 'Error boundaries are for uncaught exceptions (bugs). Replacing the form with an error page loses the user\'s input for a simple validation message.' },
        { text: 'Wrap the call in `try/catch` on the client and show the message in an `alert()`', why: 'The docs advise against throwing for expected errors at all, and `alert()` is not an accessible way to show form errors.' },
        { text: 'Redirect to a dedicated `/error` page that explains what went wrong with the form', why: 'The user just needs to fix a field. Leaving the form is a poor experience.' },
      ],
      answer: 0,
      explanation:
        'The docs split errors into two kinds. **Expected errors** (validation, failed requests): handle them explicitly and return them to the client. **Uncaught exceptions** (bugs): throw, and let error boundaries catch them. With `useActionState` the action receives `(prevState, formData)` and its return value becomes the new `state`. Render the message in an element with `aria-live="polite"` so screen readers announce it. In Server Components, the expected-error path is to check `res.ok` and render a message or call `redirect`.',
      example: {
        lang: 'tsx',
        code: `// actions.ts
'use server';
export async function createPost(prevState: State, formData: FormData) {
  const res = await fetch(API, { method: 'POST', body: formData });
  if (!res.ok) return { message: 'Failed to create post' };
  return { message: '' };
}

// form.tsx
'use client';
const [state, formAction, pending] = useActionState(createPost, { message: '' });
// <form action={formAction}> ... {state.message && <p aria-live="polite">{state.message}</p>}`,
      },
      sayIt: 'Expected errors like validation are return values shown in the UI; only real bugs are thrown and caught by error boundaries.',
      docs: { title: 'Next.js docs: Error handling', url: 'https://nextjs.org/docs/app/getting-started/error-handling' },
    },
    {
      id: 'next-error-notfound-1',
      prompt: '`/blog/[slug]` is visited with a slug that has no post. What is the idiomatic App Router way to show a 404?',
      options: [
        { text: 'Call `notFound()` from `next/navigation` in the page, with a `not-found.tsx` for the 404 UI', why: 'Correct. `notFound()` stops rendering and shows the nearest `not-found` UI.' },
        { text: 'Return `null` from the page, and Next.js turns the empty output into a 404 response', why: 'That renders an empty page with a 200 status, which is confusing for users and search engines.' },
        { text: 'Throw `new Error(\'404\')` in the page so that the segment\'s `error.tsx` handles it', why: 'A missing post is an expected case, not a bug. `notFound()` exists for exactly this.' },
        { text: 'Redirect to the home page, so visitors never see a broken or empty blog post', why: 'Users lose context, and search engines are told the URL still exists in some form.' },
      ],
      answer: 0,
      explanation:
        '`notFound()` is a control-flow function, like `redirect()`: it throws internally, so code after it does not run. In the special-file hierarchy, `not-found` sits inside `error` and `loading`, wrapping the `page`. This matters for both UX (a helpful 404) and SEO (a real not-found response instead of an empty 200 page).',
      example: {
        lang: 'tsx',
        code: `export default async function Page({ params }: PageProps<'/blog/[slug]'>) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);
  if (!post) notFound();
  return <Post post={post} />;
}`,
      },
      docs: { title: 'Next.js docs: notFound', url: 'https://nextjs.org/docs/app/api-reference/functions/not-found' },
    },
    {
      id: 'next-error-boundary-1',
      prompt: 'What is true about an `error.tsx` file in the App Router?',
      options: [
        { text: 'It must be a Client Component, gets `error` and a `retry` function, and catches errors in its segment', why: 'Correct. Error boundaries are a client-side React feature, so the file starts with `\'use client\'`.' },
        { text: 'It can be a Server Component that fetches fresh data on the server and renders it in place of the error', why: 'Error boundaries must be Client Components.' },
        { text: 'It catches errors thrown in `onClick` and other event handlers anywhere in its segment', why: 'Error boundaries only catch errors during rendering. Event handlers run later.' },
        { text: 'One `error.tsx` at the root replaces all others, and any nested ones are ignored', why: 'You can place them at any level. Errors bubble up to the nearest parent boundary, so nested files give more targeted recovery.' },
      ],
      answer: 0,
      explanation:
        'The current docs call the recovery prop `retry`, which re-fetches and re-renders the segment. Older versions and many tutorials call it `reset`. Log the error to a reporting service in an effect. For errors in the root layout, use `global-error.tsx`: it replaces the root layout when active, so it must render its own `<html>` and `<body>`.',
      example: {
        lang: 'tsx',
        code: `'use client'; // Error boundaries must be Client Components

export default function Error({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => { console.error(error); }, [error]);
  return (
    <div>
      <h2>Something went wrong!</h2>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}`,
      },
      docs: { title: 'Next.js docs: error.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/error' },
    },
    {
      id: 'next-error-catcherror-1',
      prompt: 'Only one dashboard widget should show an error fallback if it crashes, not the whole route segment. What does Next.js provide for this?',
      options: [
        { text: '`catchError` from `next/error`, which creates an error boundary you can wrap around any part of the tree', why: 'Correct. It gives component-level boundaries, while `error.tsx` works per route segment.' },
        { text: 'A second `error.tsx` file in the same folder, named after the widget it should protect', why: 'Each segment has one `error` file. It covers the whole segment, not a single widget.' },
        { text: 'A `try/catch` statement wrapped around the widget\'s JSX inside the page component', why: '`try/catch` cannot catch errors thrown while React renders child components.' },
        { text: 'Nothing; an error anywhere in a segment always replaces the whole page with the segment\'s error fallback', why: 'Error boundaries exist exactly to contain a crash to part of the UI.' },
      ],
      answer: 0,
      explanation:
        '`catchError(Fallback)` returns a component such as `<ErrorBoundary>` that you can use in any layout or page. The fallback receives your props plus `{ error, retry }`. Containing failures this way keeps the rest of the page working: a broken chart should not take down navigation. Outside Next.js, the `react-error-boundary` package does the same.',
      example: {
        lang: 'tsx',
        code: `'use client';
import { catchError, type ErrorInfo } from 'next/error';

function ErrorFallback(props: { title: string }, { error, retry }: ErrorInfo) {
  return (
    <div>
      <p>{props.title}: {error instanceof Error ? error.message : String(error)}</p>
      <button onClick={() => retry()}>Try again</button>
    </div>
  );
}

export default catchError(ErrorFallback);`,
      },
      docs: { title: 'Next.js docs: Error handling', url: 'https://nextjs.org/docs/app/getting-started/error-handling' },
    },
    {
      id: 'next-error-event-1',
      prompt: 'A button\'s `onClick` handler throws. Will the nearest `error.tsx` catch it?',
      options: [
        { text: 'No. Boundaries only catch errors during rendering; catch handler errors yourself and keep them in state', why: 'Correct. Event handlers and async code run after rendering, outside the boundary\'s reach.' },
        { text: 'Yes, every error thrown anywhere in the component tree bubbles up to the nearest boundary', why: 'Only errors thrown while rendering (and unhandled errors inside `startTransition`) do.' },
        { text: 'Yes, but only in production builds; in development the dev overlay shows the error instead', why: 'The behaviour is the same in development and production.' },
        { text: 'No, and there is no way to show these errors to the user, so they are only logged', why: 'You can catch them with `try/catch` and render a message from state.' },
      ],
      answer: 0,
      explanation:
        'The exception: unhandled errors inside `startTransition` (from `useTransition`) do bubble up to the nearest error boundary. So `startTransition(() => { throw new Error() })` is caught, while a plain `onClick` that throws is not. In handlers, use `try/catch` and `setError(...)`, then render the message, ideally in an `aria-live` region.',
      example: {
        lang: 'tsx',
        code: `const [error, setError] = useState<string | null>(null);

async function handleClick() {
  try {
    await doWork();
  } catch (reason) {
    setError(String(reason));
  }
}`,
      },
      docs: { title: 'Next.js docs: Error handling', url: 'https://nextjs.org/docs/app/getting-started/error-handling' },
    },

    // --- Route Handlers --------------------------------------------------------
    {
      id: 'next-route-basics-1',
      prompt: 'What is a Route Handler in the App Router?',
      options: [
        { text: 'A `route.ts` file exporting functions named after HTTP methods, using the Web `Request` and `Response` APIs', why: 'Correct. It is how you build API endpoints in the `app` directory.' },
        { text: 'A React component that renders JSON instead of HTML when the browser asks for `application/json`', why: 'Route Handlers are plain functions that return a `Response`; they do not render components.' },
        { text: 'A file in `pages/api` that only works when the project also uses the App Router', why: '`pages/api` is the Pages Router\'s API Routes. Route Handlers are the `app` directory equivalent, so you do not need both.' },
        { text: 'Middleware that runs before every page in the app to check or rewrite the request', why: 'That is Proxy (`proxy.ts`). A Route Handler answers requests for its own path.' },
      ],
      answer: 0,
      explanation:
        'Supported methods: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`, `HEAD` and `OPTIONS`; any other method gets `405 Method Not Allowed`. Next.js also offers `NextRequest` and `NextResponse` with extra helpers. Route Handlers are useful for webhooks, endpoints called by third parties or mobile apps, and custom responses like feeds. For mutations from your own UI, a Server Action is often simpler. Type dynamic segments with the global `RouteContext` helper.',
      example: {
        lang: 'ts',
        code: `// app/users/[id]/route.ts
import type { NextRequest } from 'next/server';

export async function GET(_req: NextRequest, ctx: RouteContext<'/users/[id]'>) {
  const { id } = await ctx.params;
  const user = await getUser(id);
  return Response.json(user);
}`,
      },
      docs: { title: 'Next.js docs: Route Handlers', url: 'https://nextjs.org/docs/app/getting-started/route-handlers' },
    },
    {
      id: 'next-route-conflict-1',
      prompt: 'Which pair of files conflicts?',
      options: [
        { text: '`app/page.tsx` and `app/route.ts`', why: 'Correct. A segment cannot have both, because each `page` or `route` file takes over all HTTP methods for its route.' },
        { text: '`app/page.tsx` and `app/api/route.ts`', why: 'Valid. They are different segments (`/` and `/api`).' },
        { text: '`app/[user]/page.tsx` and `app/api/route.ts`', why: 'Valid. The static `api` segment is matched before the dynamic `[user]` one.' },
        { text: '`app/blog/layout.tsx` and `app/blog/page.tsx`', why: 'Valid, and very common. A layout wraps the page.' },
      ],
      answer: 0,
      explanation:
        'A route is the lowest-level routing primitive. Route Handlers do not take part in layouts or client-side navigation. If you link to one (for example a file download or a feed), use a plain `<a>` rather than `<Link>`. Putting handlers under an `api/` folder is only a convention, but it keeps UI and endpoints clearly apart.',
      docs: { title: 'Next.js docs: route.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/route' },
    },
    {
      id: 'next-route-cache-1',
      prompt: 'With Cache Components enabled, which of these `GET` Route Handlers is prerendered at build time?',
      options: [
        { text: 'One that returns `Response.json({ projectName: \'Next.js\' })`', why: 'Correct. It reads no uncached or runtime data, so it can be prerendered like a static page.' },
        { text: 'One that returns `Response.json({ n: Math.random() })`', why: 'Prerendering stops when `Math.random()` is called, so it runs at request time.' },
        { text: 'One that reads `(await headers()).get(\'user-agent\')`', why: 'Runtime APIs like `headers()` stop prerendering.' },
        { text: 'One that reads `request.url`', why: 'Reading request properties (`url`, `headers`, `cookies`, `body`) depends on the request, so prerendering stops.' },
      ],
      answer: 0,
      explanation:
        'With Cache Components, `GET` handlers follow the same model as pages: they run at request time by default and are prerendered when they touch no uncached or runtime data. Prerendering stops at network requests, database queries, async file reads, request properties, `cookies()`/`headers()`/`connection()`, and random values or timestamps. Other methods (`POST`, `PUT`...) are never cached. Without Cache Components, Route Handlers are not cached by default, and you opt a `GET` in with `export const dynamic = \'force-static\'`. That export is not supported once Cache Components is on.',
      docs: { title: 'Next.js docs: Route Handlers', url: 'https://nextjs.org/docs/app/getting-started/route-handlers' },
    },
    {
      id: 'next-route-usecache-1',
      prompt: 'You want a `GET` Route Handler to return product data cached for an hour. Where does `\'use cache\'` go?',
      options: [
        { text: 'In a separate helper function that the handler calls, not directly in the handler body', why: 'Correct. The docs say `use cache` cannot be used directly inside a Route Handler body, so you extract it.' },
        { text: 'As the very first line inside the `export async function GET()` handler body', why: 'This is exactly what the docs say does not work. Move it into a helper function.' },
        { text: 'At the top of `proxy.ts`, so the response is cached before it reaches the handler', why: 'Directives like `use cache` have no effect in Proxy.' },
        { text: 'Nowhere; Route Handler responses can never be cached in any way', why: '`GET` handlers can be cached, through `use cache` in a helper (Cache Components) or `dynamic = \'force-static\'` (previous model).' },
      ],
      answer: 0,
      explanation:
        'Cached responses revalidate according to `cacheLife` when a new request arrives. The same helper can be reused by pages and handlers, and tagged with `cacheTag` so a webhook can invalidate it.',
      example: {
        lang: 'ts',
        code: `// app/api/products/route.ts
import { cacheLife } from 'next/cache';

export async function GET() {
  const products = await getProducts();
  return Response.json(products);
}

async function getProducts() {
  'use cache';
  cacheLife('hours');
  return db.query('SELECT * FROM products');
}`,
      },
      docs: { title: 'Next.js docs: Route Handlers', url: 'https://nextjs.org/docs/app/getting-started/route-handlers' },
    },

    // --- Proxy -------------------------------------------------------------------
    {
      id: 'next-proxy-1',
      prompt: 'In Next.js 16, which file runs code before a request is completed, for example to redirect based on the request or rewrite an A/B test?',
      options: [
        { text: '`proxy.ts` in the project root (or `src/`), which was called Middleware before Next.js 16', why: 'Correct. The docs say Middleware was renamed to Proxy in Next.js 16 to better reflect its purpose; the functionality is the same.' },
        { text: '`instrumentation.ts`, which runs once for every request before the route renders', why: 'That file is for OpenTelemetry and other instrumentation setup, not for handling requests.' },
        { text: '`app/route.ts`, which receives every request before it is passed to the page', why: 'A `route` file is an API endpoint for one path, not code that runs in front of matching requests.' },
        { text: 'A separate `proxy.ts` in every route folder, each one handling its own segment', why: 'Only one `proxy.ts` is supported per project. Split logic into modules and import them into it.' },
      ],
      answer: 0,
      explanation:
        'Proxy can rewrite, redirect, change request or response headers, or respond directly. Good uses: headers for a set of pages, A/B test rewrites, and redirects based on request data. For simple fixed redirects, use `redirects` in `next.config.ts` first. Export the function as `proxy` (or as the default export), and limit which paths it runs on with `config.matcher`.',
      example: {
        lang: 'ts',
        code: `// proxy.ts
import { NextResponse, type NextRequest } from 'next/server';

export function proxy(request: NextRequest) {
  return NextResponse.redirect(new URL('/home', request.url));
}

export const config = {
  matcher: '/about/:path*',
};`,
      },
      docs: { title: 'Next.js docs: Proxy', url: 'https://nextjs.org/docs/app/getting-started/proxy' },
    },
    {
      id: 'next-proxy-limits-1',
      prompt: 'A teammate wants `proxy.ts` to load the full user session from the database and enforce all permissions there. What do the docs say?',
      options: [
        { text: 'Use Proxy only for optimistic checks like redirects; it is not for full authorization or slow data fetching', why: 'Correct. Real authorization belongs where data is read and in every Server Action.' },
        { text: 'That is the recommended design; Proxy should be the single place for all auth and permission logic', why: 'The docs say the opposite. Proxy runs before many requests, and data can be reached in other ways too.' },
        { text: 'Fine, as long as the `fetch` uses `next: { revalidate: 60 }` so the session lookup is cached', why: '`fetch` caching options (`cache`, `next.revalidate`, `next.tags`) do not cache responses in Proxy.' },
        { text: 'Fine, if you add `\'use cache\'` to the proxy function so the database is not hit every time', why: 'Directives like `use cache` and `use server` have no effect in Proxy.' },
      ],
      answer: 0,
      explanation:
        'Typical pattern: Proxy reads a session cookie and redirects signed-out users away from `/dashboard` (fast, no database). Then the page, the data access layer and each Server Action check authorization properly. For data you need in Proxy, use an external cache or store, or move the work into a Server Component or Route Handler.',
      sayIt: 'I use Proxy for cheap optimistic checks like redirecting signed-out users, and do the real authorization next to the data and in every Server Action.',
      docs: { title: 'Next.js docs: proxy.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/proxy' },
    },

    // --- Instant navigation ----------------------------------------------------
    {
      id: 'next-instant-what-1',
      prompt: 'What does the Next.js guide mean by an "instant" navigation?',
      options: [
        { text: 'Rendering starts on click: static, cached and fallback content shows at once, and the server streams the rest', why: 'Correct. Instant does not mean everything is loaded; it means nothing blocks the first paint of the new page.' },
        { text: 'Every byte of the next page has already been downloaded before the user clicks the link', why: 'Dynamic parts can still stream after the click; only the shell needs to be ready.' },
        { text: 'The page is a Client Component that renders entirely in the browser and never talks to the server', why: 'That is one way to get instant transitions, but the guide is mostly about server-rendered pages with a static shell.' },
        { text: 'The page always finishes loading in under 100 ms, no matter how slow the network is', why: 'It is defined by what blocks rendering, not a time budget.' },
      ],
      answer: 0,
      explanation:
        'Setup: enable `cacheComponents: true` and `partialPrefetching: true`, then follow the validation feedback. The definition assumes warm caches, so the very first visit may still wait while a cached result is computed. Tools: `\'use cache\'` puts data in the static shell; `<Suspense>` gives uncached or runtime parts a fallback; the per-route **App Shell** renders during client navigation, and `<Link>` prefetches it by default.',
      docs: { title: 'Next.js docs: Instant navigation', url: 'https://nextjs.org/docs/app/guides/instant-navigation' },
    },
    {
      id: 'next-instant-layout-1',
      prompt: 'A route passes instant-navigation validation for a direct page load but fails it for client navigation. How is that possible?',
      options: [
        { text: 'On client navigation only the part below the shared layout re-renders, so a `<Suspense>` above it is never used', why: 'Correct. Validation simulates both cases separately, and a route can pass one and fail the other.' },
        { text: 'Client navigation never uses Suspense boundaries at all, so no fallback can be shown while the page loads', why: 'It does; the boundaries just need to be below the shared layout to be used during the transition.' },
        { text: 'Validation runs in a random order on each check, so results for the same route can differ', why: 'It is deterministic: one simulated page load, one simulated client navigation.' },
        { text: 'Direct page loads skip validation entirely, so only client navigations are really checked', why: 'Both are validated, independently.' },
      ],
      answer: 0,
      explanation:
        'For a direct visit, a boundary up at the root layout can catch everything. During a client navigation, the shared layout stays mounted and only the new page renders, so the page itself needs its own `<Suspense>` boundaries (or cached data) to avoid blocking. Related detail: `useSearchParams()` suspends during prerendering for page loads, but resolves synchronously on client navigations.',
      docs: { title: 'Next.js docs: Instant navigation', url: 'https://nextjs.org/docs/app/guides/instant-navigation' },
    },
    {
      id: 'next-instant-prefetch-1',
      prompt: 'With Partial Prefetching, what does `<Link href="/checkout" prefetch>` (that is, `prefetch={true}`) add over the default?',
      options: [
        { text: 'It also prefetches page content for the real URL (`params`, `searchParams`), not just the App Shell', why: 'Correct. By default each visible link prefetches only the App Shell, which is shared by all links to that route.' },
        { text: 'It turns prefetching on at all; without the prop, links never prefetch anything', why: 'Visible links prefetch the App Shell by default.' },
        { text: 'It makes a slow, blocking route instant on its own, without any `<Suspense>` boundaries', why: 'The docs say: first make the route instant with its App Shell; per-link prefetching cannot fix a route that blocks without it.' },
        { text: 'It stores the whole prefetched page in localStorage so it survives a browser restart', why: 'Prefetched data lives in the router\'s memory cache, not localStorage.' },
      ],
      answer: 0,
      explanation:
        'Per-link prefetching is worth it for routes whose content depends on URL data, such as a search results page. It costs one server render per prefetched link, so use it deliberately. The prefetched data is reused until its `stale` time passes or the `searchParams` change.',
      docs: { title: 'Next.js docs: Instant navigation', url: 'https://nextjs.org/docs/app/guides/instant-navigation' },
    },
    {
      id: 'next-instant-quality-1',
      prompt: 'Your route passes instant-navigation validation by wrapping the whole page in one `<Suspense>` near the top. What does the guide say about this?',
      options: [
        { text: 'Instant is not the same as good loading states; one high boundary can hide most of the page', why: 'Correct. Push uncached work down into small, well-placed boundaries so most of the page shows immediately.' },
        { text: 'It is the recommended pattern: exactly one boundary per page, placed as high up as possible', why: 'It passes validation but gives a poor experience, with most of the page hidden behind a spinner.' },
        { text: 'Validation would fail, because only one `<Suspense>` boundary is allowed in the whole app', why: 'You can use many boundaries. The issue is the quality of the result.' },
        { text: 'It makes the whole page fully static, so nothing on it ever needs to be streamed in later', why: 'Content inside the boundary still streams at request time.' },
      ],
      answer: 0,
      explanation:
        'The guide\'s levers: **push down** (move the I/O into a smaller child wrapped in Suspense), **cache** (`\'use cache\'` with `cacheLife`), and **per-link prefetching** for routes that read URL data. And when a caching decision is unclear, keep the data fresh behind `<Suspense>` rather than guessing a cache lifetime. Showing stale data by mistake is worse than showing a small skeleton.',
      docs: { title: 'Next.js docs: Instant navigation', url: 'https://nextjs.org/docs/app/guides/instant-navigation' },
    },
    {
      id: 'next-instant-optout-1',
      prompt: 'An admin page is allowed to block while it loads, and you do not want validation feedback for it. What do you do?',
      options: [
        { text: 'Export `instant = false` from that page or layout file', why: 'Correct. It opts that segment out of validation feedback; navigation to it then blocks on the server.' },
        { text: 'Delete `cacheComponents` from `next.config` so validation stops for the whole app', why: 'That turns off the whole caching model for every route to silence one page.' },
        { text: 'Add `\'use client\'` to the root layout so the page is no longer validated', why: 'That would make the whole app client-rendered.' },
        { text: 'Wrap the page component in `try/catch` so the validation errors are ignored', why: 'Validation feedback is not a runtime exception.' },
      ],
      answer: 0,
      explanation:
        'Details: child pages are still validated unless they also opt out. A Client Component page needs a Server Component wrapper to export `instant`. If the content depends on cookies but has a known lifetime, `\'use cache: private\'` (with a `stale` time of at least 5 minutes) can make it fast instead. To check only segments that export `instant`, set `experimental.instantInsights.validationLevel` to `\'manual-warning\'`; the default is `\'warning\'`, which validates every page.',
      example: {
        lang: 'tsx',
        code: `// app/admin/page.tsx
export const instant = false;`,
      },
      docs: { title: 'Next.js docs: Instant navigation', url: 'https://nextjs.org/docs/app/guides/instant-navigation' },
    },
    {
      id: 'next-instant-testing-1',
      prompt: 'How can you check and test that navigations stay instant?',
      options: [
        { text: 'Dev overlay insights, the DevTools Navigation Inspector, and `instant()` from `@next/playwright`', why: 'Correct. Together they cover feedback while coding, manual inspection and automated regression tests.' },
        { text: 'Only Lighthouse scores, which measure the navigation speed of every route in the app for you', why: 'Lighthouse measures page loads, not client-side navigations or which parts block.' },
        { text: 'There is no tooling for it; you click through the app and check each page by eye instead', why: 'Next.js ships validation, DevTools and a Playwright helper for this.' },
        { text: 'Run `next build` and compare the bundle size of each route with the previous build', why: 'Bundle size matters for hydration, but it does not show whether a navigation blocks.' },
      ],
      answer: 0,
      explanation:
        'The Navigation Inspector freezes the page at its initial loading state, for both page loads and client navigations, so you can see exactly what shows instantly. React DevTools\' Suspense panel can toggle each boundary between fallback and resolved. The `instant()` helper scopes assertions to the UI that is available right away. Note that when `next dev` skips server caches for a request, validation is skipped for that request too. Confirm that prefetching really finished with a production build.',
      docs: { title: 'Next.js docs: Instant navigation', url: 'https://nextjs.org/docs/app/guides/instant-navigation' },
    },
  ],
};
