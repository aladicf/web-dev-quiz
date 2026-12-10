import type { Topic } from '../types';

export const nextjs: Topic = {
  slug: 'nextjs',
  title: 'Next.js: routing, rendering and navigation',
  blurb: 'Project structure, layouts and pages, rendering strategies, Server vs Client Components, linking, prefetching and SEO.',
  questions: [
    {
      id: 'next-what-1',
      prompt: 'What does Next.js add on top of React?',
      options: [
        { text: 'Routing, server and static rendering, data fetching, asset optimization and deployment tooling', why: 'Correct. React is a UI library; Next.js is a full framework built around it.' },
        { text: 'A different component model that replaces JSX with its own template language for pages', why: 'Next.js uses normal React components and JSX.' },
        { text: 'A built-in state management library that replaces `useState` and Context in your components', why: 'Next.js does not include a client state store.' },
        { text: 'Nothing on its own; it is just an alias for React published under a different name', why: 'Next.js adds a lot: file-based routing, rendering strategies and server features.' },
      ],
      answer: 0,
      explanation:
        'React only decides how to turn state into UI. A real website also needs routing, HTML generated on the server for speed and SEO, data loading, optimized assets, metadata and a build/deploy pipeline. Next.js provides these with conventions, so teams do not have to assemble them by hand.',
      docs: { title: 'Next.js docs: Introduction', url: 'https://nextjs.org/docs' },
    },
    {
      id: 'next-render-1',
      prompt: 'A company blog changes a few times a day and must be fast and SEO-friendly. Which rendering strategy fits best?',
      options: [
        { text: 'ISR: static pages regenerated after a time window or on demand when content changes', why: 'Correct. You get static speed with content that stays fresh.' },
        { text: 'CSR: render everything in the browser, fetching each post from an API after the page loads', why: 'Search engines and users get an empty shell first, which hurts SEO and LCP.' },
        { text: 'SSR on every request, so each visitor\'s page is rendered fresh with the latest content', why: 'It works, but you pay server time on every visit for content that rarely changes.' },
        { text: 'SSG with a full rebuild of the site by hand every time an editor changes a post', why: 'It is fast to serve, but editors would wait for deploys to see changes.' },
      ],
      answer: 0,
      explanation:
        'Strategies: CSR (browser builds the page, fine behind a login), SSR (HTML per request, for personalized or always-fresh content), SSG (HTML at build time, fastest), ISR (static plus background regeneration, ideal for CMS content), streaming (send HTML in chunks as data arrives). In the App Router, on-demand regeneration is triggered with `revalidatePath` or `revalidateTag`, often from a CMS webhook or hook. With Next.js 16 Cache Components, the same idea is written as `\'use cache\'` plus `cacheLife` (how long) and `cacheTag` (what to invalidate).',
      sayIt: 'I default to static or cached rendering because it is fastest, and use server rendering only for content that must be fresh or personalized.',
      docs: { title: 'Next.js docs: Incremental Static Regeneration', url: 'https://nextjs.org/docs/app/guides/incremental-static-regeneration' },
    },
    {
      id: 'next-render-2',
      prompt: 'An account dashboard shows data specific to the logged-in user on every request. Which approach fits?',
      options: [
        { text: 'Dynamic server rendering (or client fetching behind the login)', why: 'Correct. The content is personalized, so it cannot be one shared static page.' },
        { text: 'SSG at build time, with one page generated for each user account', why: 'Build time does not know who will log in. Every user would get the same page.' },
        { text: 'ISR with a one-day window, so pages refresh once per day', why: 'A cached page would be shared between users, which could leak personal data.' },
        { text: 'A single static HTML file on a CDN, shared by every user', why: 'Same problem as SSG: no per-user data.' },
      ],
      answer: 0,
      explanation:
        'Personalized content is dynamic: reading cookies or headers means it must render per request. In the previous model that made the whole route dynamic; with Cache Components only the part inside a `<Suspense>` boundary is, and the rest of the page can still be a prerendered static shell. Highly interactive dashboards behind a login are also a fine place for client-side rendering, since SEO does not matter there. Be careful never to cache personalized responses in a shared cache.',
      docs: { title: 'Next.js docs: Caching', url: 'https://nextjs.org/docs/app/getting-started/caching' },
    },
    {
      id: 'next-router-1',
      prompt: 'In the App Router, which file creates the route `/blog/my-first-post`?',
      options: [
        { text: '`app/blog/[slug]/page.tsx`', why: 'Correct. Folders define the URL segments, `[slug]` is a dynamic segment, and `page.tsx` makes it publicly routable.' },
        { text: '`app/blog/my-first-post.tsx`', why: 'In the App Router, files other than special ones (`page`, `layout`, `route`...) do not create routes.' },
        { text: '`pages/blog/[slug]/layout.tsx`', why: 'That mixes the older Pages Router folder with an App Router file name; a layout alone is not a route.' },
        { text: '`app/blog/slug.tsx`', why: 'Dynamic segments need square brackets, and the file must be `page.tsx` inside the folder.' },
      ],
      answer: 0,
      explanation:
        'Special files: `layout.tsx` (shared wrapper that persists across navigation), `page.tsx` (the route UI), `loading.tsx` (Suspense fallback), `error.tsx` (error boundary), `not-found.tsx` (404), `route.ts` (API endpoint). Route groups like `(marketing)` organize folders without changing the URL.',
      docs: { title: 'Next.js docs: Layouts and pages', url: 'https://nextjs.org/docs/app/getting-started/layouts-and-pages' },
    },
    {
      id: 'next-rsc-1',
      prompt: 'Which of these requires a Client Component (`\'use client\'`)?',
      options: [
        { text: 'A menu that opens with `useState` when you click a button', why: 'Correct. State, effects, event handlers and browser APIs need a Client Component.' },
        { text: 'A page that awaits data from the database and renders a list', why: 'Server Components can be async and read data directly. No client JS needed.' },
        { text: 'A component that reads a secret API key to call a service', why: 'This must be on the server, where secrets are safe. Never in a Client Component.' },
        { text: 'A static footer with links', why: 'Static markup works perfectly as a Server Component, shipping zero JS.' },
      ],
      answer: 0,
      explanation:
        'Server Components (the default) run only on the server, can be `async`, and send no JavaScript for themselves. Client Components are rendered to HTML on the server for the first load and then hydrated in the browser so they can be interactive. Rule of thumb: keep things as Server Components and push `\'use client\'` down to the smallest interactive leaves.',
      docs: { title: 'Next.js docs: Server and Client Components', url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components' },
    },
    {
      id: 'next-rsc-2',
      prompt: 'What can a Server Component pass to a Client Component as props?',
      options: [
        { text: 'Serializable data (strings, numbers, plain objects, arrays) and React elements as children', why: 'Correct. Props cross a network boundary, so they must be serializable.' },
        { text: 'Any function, including event handlers that are defined in the Server Component itself', why: 'Regular functions cannot be serialized. The exception is Server Actions, which are passed as references.' },
        { text: 'Class instances with their methods, such as a database client or an ORM model', why: 'Methods and internal state cannot be serialized and sent to the browser (and you would not want to send a DB client).' },
        { text: 'Nothing; Server and Client Components cannot be combined or pass data to each other', why: 'Server Components routinely render Client Components and pass them props.' },
      ],
      answer: 0,
      explanation:
        'A powerful pattern: a Client Component (for example a collapsible panel) can receive Server Components through `children`. The server renders the children; the client only handles the toggle. This keeps most of the tree on the server.',
      docs: { title: 'Next.js docs: Passing data from Server to Client Components', url: 'https://nextjs.org/docs/app/getting-started/server-and-client-components#passing-data-from-server-to-client-components' },
    },
    {
      id: 'next-fetch-1',
      prompt: 'In a recent Next.js App Router version, how do you read the `slug` in a dynamic page?',
      snippet: {
        lang: 'tsx',
        code: `// app/blog/[slug]/page.tsx
export default async function Post({ params }: { params: Promise<{ slug: string }> }) {
  // ???
}`,
      },
      options: [
        { text: '`const { slug } = await params;`', why: 'Correct. In recent versions `params` is a promise, so you await it.' },
        { text: '`const slug = useParams().slug;`', why: '`useParams` is a client hook. This is an async Server Component.' },
        { text: '`const slug = window.location.pathname;`', why: 'There is no `window` on the server.' },
        { text: '`const slug = params.slug;` (no await)', why: 'That was the older API. Now `params` is a promise; reading `.slug` directly gives `undefined` (or a warning).' },
      ],
      answer: 0,
      explanation:
        'In the App Router you simply `await` data in Server Components: `const post = await getPost(slug); if (!post) notFound();`. Export `generateStaticParams` to pre-build known slugs at build time (SSG). APIs and caching defaults have changed between versions, so always check the docs for the version your project uses.',
      example: {
        lang: 'tsx',
        code: `export async function generateStaticParams() {
  const posts = await getAllPosts();
  return posts.map(p => ({ slug: p.slug }));
}`,
      },
      docs: { title: 'Next.js docs: page.js params', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/page#params-optional' },
    },
    {
      id: 'next-link-1',
      prompt: 'Why use `<Link href="/about">` instead of `<a href="/about">` for internal links in Next.js?',
      options: [
        { text: 'It navigates on the client (no full page reload) and prefetches the target route', why: 'Correct. Navigation feels instant and layouts keep their state.' },
        { text: 'Plain `<a>` tags are not allowed in Next.js and fail the build with a lint error', why: 'They work, they just cause a full page reload. `Link` renders an `<a>` under the hood.' },
        { text: '`Link` is required for SEO, because crawlers ignore plain `<a>` tags on React sites', why: 'Search engines see a normal `<a href>` either way, since `Link` renders one.' },
        { text: '`Link` opens internal pages in a new tab so the user does not lose their place', why: 'It navigates in the same tab unless you add `target`.' },
      ],
      answer: 0,
      explanation:
        'Because `Link` outputs a real anchor element, it stays accessible and crawlable while adding SPA-style navigation. Use plain `<a>` for external links.',
      docs: { title: 'Next.js docs: Linking and navigating', url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating' },
    },
    {
      id: 'next-image-1',
      prompt: 'What does `next/image` do for you?',
      options: [
        { text: 'Resizes images, serves WebP/AVIF, lazy loads, and reserves space to prevent layout shift', why: 'Correct. It targets LCP and CLS directly.' },
        { text: 'It only adds an `alt` attribute automatically, based on the file name of the image', why: '`alt` is required and you write it yourself. The component does much more.' },
        { text: 'It inlines every image as base64 so the page needs no extra image requests', why: 'That would bloat HTML. It generates optimized image URLs instead.' },
        { text: 'It converts every image to SVG so that it stays sharp at any screen resolution', why: 'Raster images cannot be meaningfully converted to SVG.' },
      ],
      answer: 0,
      explanation:
        'For the main above-the-fold image (often the LCP element), mark it as high priority (the `priority` prop, or `preload`/`fetchPriority` in newer versions) so it is not lazy loaded. Similarly `next/font` self-hosts fonts and avoids layout shift and extra requests to third-party font servers.',
      docs: { title: 'Next.js docs: Image optimization', url: 'https://nextjs.org/docs/app/getting-started/images' },
    },
    {
      id: 'next-metadata-1',
      prompt: 'How do you set a unique `<title>` and description for each blog post page in the App Router?',
      options: [
        { text: 'Export a `generateMetadata` function from the page that returns `{ title, description }`', why: 'Correct. Static pages can export a `metadata` object; dynamic ones use `generateMetadata`.' },
        { text: 'Set `document.title` and the meta tag in a `useEffect` when the post component mounts', why: 'That only runs in the browser, after load. Crawlers and link previews may not see it.' },
        { text: 'Add a `<head>` tag with `<title>` and `<meta>` inside each blog post component', why: 'In the App Router the Metadata API is the supported way to manage head tags.' },
        { text: 'You cannot; every page in the App Router shares the title set in the root layout', why: 'Per-page metadata is fully supported.' },
      ],
      answer: 0,
      explanation:
        'The Metadata API covers title, description and Open Graph/Twitter tags for link previews. There are also file conventions for `sitemap.ts`, `robots.ts` and Open Graph images. All of this ends up in the initial HTML, which is what search engines and social platforms read.',
      docs: { title: 'Next.js docs: generateMetadata', url: 'https://nextjs.org/docs/app/api-reference/functions/generate-metadata' },
    },
    {
      id: 'next-env-1',
      prompt: 'Which environment variable is exposed to the browser in Next.js?',
      options: [
        { text: '`NEXT_PUBLIC_ANALYTICS_ID`', why: 'Correct. The `NEXT_PUBLIC_` prefix inlines the value into the client bundle.' },
        { text: '`DATABASE_URL`', why: 'Without the prefix it is server-only, which is exactly where a database URL belongs.' },
        { text: '`STRIPE_SECRET_KEY`', why: 'Server-only (no prefix), and it must stay that way.' },
        { text: 'All variables in `.env.local`', why: 'Only `NEXT_PUBLIC_` variables reach the browser; the rest stay on the server.' },
      ],
      answer: 0,
      explanation:
        'Anything sent to the browser is public: users can read it in DevTools. Never put secrets in `NEXT_PUBLIC_` variables. Keep secrets in `.env.local` (not committed) and your host\'s environment settings.',
      docs: { title: 'Next.js docs: Environment variables', url: 'https://nextjs.org/docs/app/guides/environment-variables' },
    },
    // --- Project structure -----------------------------------------------------
    {
      id: 'next-structure-folders-1',
      prompt: 'In the App Router, what do the folders `app/(marketing)/` and `app/blog/_components/` do?',
      options: [
        { text: '`(marketing)` is a route group, left out of the URL; `_components` is a private, non-routable folder', why: 'Correct. Parentheses group routes without changing URLs; a leading underscore opts the folder and its subfolders out of routing.' },
        { text: 'Both create URL segments, so the pages live at `/(marketing)/...` and `/blog/_components`', why: 'Neither does. Route groups are omitted from the URL, and private folders cannot become routes.' },
        { text: '`(marketing)` makes its routes private to logged-in users; `_components` makes them public', why: 'It is the other way round: underscore means private. Parentheses only group.' },
        { text: 'They are just naming styles for teams, with no special meaning to the Next.js router', why: 'Both are framework conventions. Names like `components`, `lib` or `utils` without the prefix are the ones with no special meaning.' },
      ],
      answer: 0,
      explanation:
        'Folders define URL segments, but a route only becomes public when the segment has a `page` or `route` file. So you can colocate components, tests and styles inside `app` safely. Private folders make that intent explicit and avoid clashing with future special file names. Route groups like `(marketing)` and `(shop)` can each have their own `layout.tsx` without adding anything to the URL: `app/(marketing)/about/page.tsx` is just `/about`. Need a real URL segment that starts with an underscore? Name the folder `%5Fname`.',
      docs: { title: 'Next.js docs: Project structure', url: 'https://nextjs.org/docs/app/getting-started/project-structure' },
    },
    {
      id: 'next-structure-catchall-1',
      prompt: 'Which file matches `/docs`, `/docs/setup` and `/docs/setup/install`?',
      options: [
        { text: '`app/docs/[[...slug]]/page.tsx`', why: 'Correct. Double brackets make the catch-all optional, so it also matches `/docs` with no extra segments.' },
        { text: '`app/docs/[...slug]/page.tsx`', why: 'A catch-all needs at least one segment, so it matches `/docs/setup` and deeper but not `/docs` itself.' },
        { text: '`app/docs/[slug]/page.tsx`', why: 'A single dynamic segment matches exactly one level, like `/docs/setup`, but not `/docs/setup/install`.' },
        { text: '`app/docs/*/page.tsx`', why: 'Next.js uses square brackets for dynamic segments, not glob patterns.' },
      ],
      answer: 0,
      explanation:
        '`[slug]` matches one segment, `[...slug]` matches one or more, and `[[...slug]]` matches zero or more. With catch-alls, `params.slug` is an array of segments, such as `[\'setup\', \'install\']`. Values arrive through the `params` prop, which is a promise you `await`.',
      docs: { title: 'Next.js docs: Dynamic routes', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/dynamic-routes' },
    },
    {
      id: 'next-hierarchy-1',
      prompt: '`app/dashboard/layout.tsx` throws an error. Why does `app/dashboard/error.tsx` not catch it?',
      options: [
        { text: '`error.tsx` renders inside the same segment\'s layout, so the parent segment\'s boundary catches it', why: 'Correct. The order is layout > template > error > loading > not-found > page.' },
        { text: '`error.tsx` only catches errors thrown in Client Components, and layouts are Server Components', why: 'It catches rendering errors from Server and Client Components below it. The issue is where it sits in the tree.' },
        { text: 'The file must be named `error-boundary.tsx` for Next.js to use it as an error boundary', why: 'The special file is called `error`.' },
        { text: 'Layouts cannot throw errors, so the error must really be coming from somewhere else', why: 'They can. Their errors just go to the boundary above them.' },
      ],
      answer: 0,
      explanation:
        'For each segment Next.js nests the special files in this order: `layout` > `template` > `error` (error boundary) > `loading` (Suspense boundary) > `not-found` > `page` or a nested layout. Because the error boundary sits inside the layout, the layout keeps working when the page fails, and the user can retry. Errors in the root layout are caught by `global-error.tsx`, which must render its own `<html>` and `<body>`.',
      example: {
        lang: 'tsx',
        code: `<Layout>
  <Template>
    <ErrorBoundary fallback={<Error />}>
      <Suspense fallback={<Loading />}>
        <NotFoundBoundary fallback={<NotFound />}>
          <Page />
        </NotFoundBoundary>
      </Suspense>
    </ErrorBoundary>
  </Template>
</Layout>`,
      },
      docs: { title: 'Next.js docs: Component hierarchy', url: 'https://nextjs.org/docs/app/getting-started/project-structure#component-hierarchy' },
    },
    {
      id: 'next-intercept-1',
      prompt: 'Clicking a photo in a feed should open it in a modal over the feed, but visiting `/photo/1` directly (or refreshing) should show the full photo page. Which App Router features do this?',
      options: [
        { text: 'A parallel route slot (`@modal`) plus an intercepting route (`(.)photo/[id]`)', why: 'Correct. The intercepting route renders the photo in the current layout during client navigation; a direct visit renders the normal `photo/[id]` page.' },
        { text: 'A route group `(photo)` that wraps the feed and the photo page in one layout', why: 'Route groups only organize folders and layouts; they do not change what renders on navigation.' },
        { text: 'A private folder `_photo` that holds the modal component next to the feed page', why: 'Private folders are not routable at all.' },
        { text: 'Client-side state only; the router has no feature that can help with this', why: 'You could build it by hand, but then the modal would not have its own shareable URL that survives a refresh.' },
      ],
      answer: 0,
      explanation:
        'Parallel routes use `@folder` slots, which the layout receives as props next to `children` (for example `props.modal`). Intercepting routes use `(.)` for the same level, `(..)` for one level up, `(..)(..)` for two levels up and `(...)` for the app root. A slot also needs a `default.tsx` fallback (often returning `null`) for URLs it does not match.',
      example: {
        lang: 'text',
        code: `app/
  layout.tsx            // renders {children} and {modal}
  page.tsx              // the feed
  photo/[id]/page.tsx   // full page for direct visits
  @modal/
    default.tsx         // returns null
    (.)photo/[id]/page.tsx  // modal shown on client navigation`,
      },
      docs: { title: 'Next.js docs: Intercepting routes', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/intercepting-routes' },
    },

    // --- Layouts and pages -----------------------------------------------------
    {
      id: 'next-layout-root-1',
      prompt: 'Which statement about layouts in the App Router is true?',
      options: [
        { text: 'The root layout is required and renders `<html>` and `<body>`; layouts keep state across child navigations', why: 'Correct. That is what makes layouts good for shared navigation, sidebars and providers.' },
        { text: 'Layouts re-mount on every navigation, so any state inside them is reset each time', why: 'That describes `template.tsx`. Layouts persist across navigations.' },
        { text: 'The root layout is optional, because Next.js adds the `<html>` and `<body>` tags automatically when missing', why: 'The root layout is required, and it is where you write the `<html>` and `<body>` tags yourself.' },
        { text: 'Only one layout is allowed per app, so nested sections must share the root layout', why: 'Layouts nest: every folder can have one, and it wraps its child segments through `children`.' },
      ],
      answer: 0,
      explanation:
        'Layouts nest: the root layout wraps `app/blog/layout.tsx`, which wraps the pages under `/blog`. Need state or effects to reset on every navigation (an enter animation, or logging each page view)? Use `template.tsx`, which re-mounts each time. You can even have **multiple root layouts**: remove the top-level layout and give each route group, such as `(marketing)` and `(shop)`, its own layout with `<html>` and `<body>`.',
      example: {
        lang: 'tsx',
        code: `export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}`,
      },
      docs: { title: 'Next.js docs: layout.js', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/layout' },
    },
    {
      id: 'next-searchparams-1',
      prompt: 'A product list page filters results from the database based on `?category=shoes`. Where should the page read the query string?',
      options: [
        { text: 'From the page\'s `searchParams` prop (a promise you `await`) in the Server Component', why: 'Correct. Use the prop when the query string decides what data the page loads, such as filtering or pagination.' },
        { text: 'With the `useSearchParams` hook, called at the top of the page\'s Server Component', why: '`useSearchParams` is a client hook. It fits when data is already loaded and you only filter on the client.' },
        { text: 'With `window.location.search`, read while the page component renders', why: 'There is no `window` on the server. It is only an option inside event handlers.' },
        { text: 'Nowhere; query strings cannot be read by pages in the App Router', why: 'They can, through the `searchParams` prop or the `useSearchParams` hook.' },
      ],
      answer: 0,
      explanation:
        'From the docs: use the `searchParams` prop to load data for the page; `useSearchParams` when the params only affect client-side behaviour (filtering a list already loaded through props); and `new URLSearchParams(window.location.search)` inside a callback, when you want to read the value without causing re-renders. Reading `searchParams` needs an incoming request, so that part of the page renders dynamically. With Cache Components, keep it inside a `<Suspense>` boundary.',
      example: {
        lang: 'tsx',
        code: `export default async function Page({ searchParams }: PageProps<'/products'>) {
  const { category } = await searchParams;
  const products = await getProducts({ category });
  // ...
}`,
      },
      docs: { title: 'Next.js docs: page.js searchParams', url: 'https://nextjs.org/docs/app/api-reference/file-conventions/page#searchparams-optional' },
    },
    {
      id: 'next-pageprops-1',
      prompt: 'What are `PageProps<\'/blog/[slug]\'>` and `LayoutProps<\'/dashboard\'>`?',
      options: [
        { text: 'Global type helpers generated by Next.js that type `params`, `searchParams` and slots for a route', why: 'Correct. They are available without imports, and types are generated by `next dev`, `next build` or `next typegen`.' },
        { text: 'React hooks for reading the current route\'s params and search params in Client Components', why: 'They are TypeScript types, not runtime functions.' },
        { text: 'Wrapper components you put around pages and layouts to pass route props down to them', why: 'They only describe props for type checking; nothing renders.' },
        { text: 'Types you must import from `next/types` and fill in by hand for each route in the app', why: 'They are global and generated from your route structure, so the route string is checked.' },
      ],
      answer: 0,
      explanation:
        'They replace hand-written types like `{ params: Promise<{ slug: string }> }`, which can drift from the folder structure. `LayoutProps` also includes named slots from parallel routes; an `@analytics` folder shows up as `props.analytics`. Static routes resolve `params` to `{}`.',
      example: {
        lang: 'tsx',
        code: `export default async function Page(props: PageProps<'/blog/[slug]'>) {
  const { slug } = await props.params;
  return <h1>{slug}</h1>;
}`,
      },
      docs: { title: 'Next.js docs: Route props helpers', url: 'https://nextjs.org/docs/app/getting-started/layouts-and-pages#route-props-helpers' },
    },

    // --- Linking and navigating ------------------------------------------------
    {
      id: 'next-prefetch-1',
      prompt: '`<Link>` prefetches routes when they enter the viewport. How much of a **dynamic** route is prefetched?',
      options: [
        { text: 'It is skipped, or partly prefetched (shared layouts and loading skeleton) if it has a `loading.tsx`', why: 'Correct. That is why the docs recommend `loading.tsx` for dynamic routes: navigation can start instantly with the skeleton.' },
        { text: 'The full route, including all of its data, prefetched in exactly the same way as a static route', why: 'Only static routes are fully prefetched. Rendering every dynamic route ahead of time would waste server work on pages users may never open.' },
        { text: 'Nothing; the App Router never prefetches anything, whether static or dynamic', why: 'Static routes are fully prefetched, and dynamic routes can be partly prefetched.' },
        { text: 'Only the route\'s JavaScript bundle, but never any of its rendered HTML or its data', why: 'Prefetching loads route content (the RSC payload), not just code.' },
      ],
      answer: 0,
      explanation:
        'How navigation stays fast: server rendering (prerendered at build or revalidation, or dynamic per request), prefetching, streaming and client-side transitions that keep shared layouts mounted. Things that make transitions slow: dynamic routes without `loading.tsx`, dynamic segments that could be prerendered but lack `generateStaticParams`, slow networks, disabled prefetching, and large bundles that delay hydration (`<Link>` must hydrate before it can prefetch).',
      example: {
        lang: 'tsx',
        code: `// app/dashboard/loading.tsx
export default function Loading() {
  return <LoadingSkeleton />;
}`,
      },
      docs: { title: 'Next.js docs: Prefetching', url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating#prefetching' },
    },
    {
      id: 'next-linkstatus-1',
      prompt: 'On a slow connection, users click a `<Link>` and nothing seems to happen for a second because the prefetch has not finished. What gives instant feedback?',
      options: [
        { text: 'The `useLinkStatus` hook from `next/link`, which reports `pending` for the clicked link', why: 'Correct. Show a small indicator while `pending` is true. The docs suggest a short delay (around 100ms) so it does not flash on fast navigations.' },
        { text: 'Replace `<Link>` with a plain `<a>`, so the browser shows its own loading indicator', why: 'That causes a full page reload, which is slower and loses layout state.' },
        { text: 'Set `prefetch={false}` on every link, so that navigation starts only after the click', why: 'That makes navigation slower, not more responsive.' },
        { text: 'Use a `useEffect` that polls `window.location` and shows a spinner when it changes', why: 'Polling is wasteful and does not know when the router is pending.' },
      ],
      answer: 0,
      explanation:
        '`useLinkStatus` must be used in a Client Component rendered inside the `<Link>`. Start the indicator invisible and fade it in after a delay, so fast navigations do not flash. A global progress bar is another option. If the route has a `loading.tsx`, the prefetched skeleton is usually enough; this hook covers the case where even that has not arrived yet.',
      example: {
        lang: 'tsx',
        code: `'use client';
import { useLinkStatus } from 'next/link';

export function LoadingIndicator() {
  const { pending } = useLinkStatus();
  return <span aria-hidden className={pending ? 'is-pending' : ''} />;
}`,
      },
      docs: { title: 'Next.js docs: useLinkStatus', url: 'https://nextjs.org/docs/app/api-reference/functions/use-link-status' },
    },
    {
      id: 'next-prefetch-off-1',
      prompt: 'A table with 500 rows each has a `<Link>`. When is `prefetch={false}` a good idea, and what is the trade-off?',
      options: [
        { text: 'In big lists, to avoid prefetching hundreds of routes; the cost is slower navigation on click', why: 'Correct. You trade some navigation speed for far fewer background requests.' },
        { text: 'Always; prefetching is a bad default that wastes bandwidth on every page of the app', why: 'For normal navigation, prefetching is what makes route changes feel instant.' },
        { text: 'Never; turning prefetching off breaks the link so it no longer navigates at all', why: 'The link still works. It just does not load the route ahead of time.' },
        { text: 'Only for links to external sites, because internal routes always need prefetching', why: 'External links are not prefetched by `<Link>` anyway.' },
      ],
      answer: 0,
      explanation:
        'A middle ground from the docs is prefetching on hover: start with `prefetch={false}` and switch to the default (`null`) on `onMouseEnter`. That keeps most of the speed and avoids the flood of requests for links the user never points at.',
      example: {
        lang: 'tsx',
        code: `'use client';
export function HoverPrefetchLink({ href, children }: { href: string; children: React.ReactNode }) {
  const [active, setActive] = useState(false);
  return (
    <Link href={href} prefetch={active ? null : false} onMouseEnter={() => setActive(true)}>
      {children}
    </Link>
  );
}`,
      },
      docs: { title: 'Next.js docs: Link prefetch', url: 'https://nextjs.org/docs/app/api-reference/components/link#prefetch' },
    },
    {
      id: 'next-history-1',
      prompt: 'You can call `window.history.pushState` and `replaceState` directly in Next.js. Which fits which case?',
      options: [
        { text: '`pushState` for a sort order the user may go back from; `replaceState` for a locale switch', why: 'Correct. `pushState` adds a history entry; `replaceState` overwrites the current one.' },
        { text: 'Both trigger a full page reload in Next.js, so you should always use `<Link>` instead', why: 'Next.js integrates both into its router, with no reload.' },
        { text: '`replaceState` adds a new history entry, while `pushState` overwrites the current one', why: 'It is the other way round.' },
        { text: 'Neither one updates `usePathname` or `useSearchParams`, so the UI gets out of sync', why: 'Next.js syncs both hooks when you call these APIs.' },
      ],
      answer: 0,
      explanation:
        'This is useful for URL state like filters and sorting without a server round trip. Subtlety from the docs: `window.location` updates right away, but `usePathname`/`useSearchParams` update inside a React transition, so they can lag a moment behind local state. If only an event handler needs the URL, read `window.location` there instead of subscribing with the hooks.',
      example: {
        lang: 'tsx',
        code: `function updateSorting(order: 'asc' | 'desc') {
  const params = new URLSearchParams(searchParams.toString());
  params.set('sort', order);
  window.history.pushState(null, '', \`?\${params.toString()}\`);
}`,
      },
      docs: { title: 'Next.js docs: Native History API', url: 'https://nextjs.org/docs/app/getting-started/linking-and-navigating#native-history-api' },
    },
  ],
};
