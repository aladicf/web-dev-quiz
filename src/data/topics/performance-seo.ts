import type { Topic } from '../types';

export const performanceSeo: Topic = {
  slug: 'performance-seo',
  title: 'Performance and SEO',
  blurb: 'Core Web Vitals, images, lazy loading, bundle size and on-page SEO.',
  questions: [
    {
      id: 'perf-cwv-1',
      prompt: 'Which three metrics are the current Core Web Vitals?',
      options: [
        { text: 'LCP, INP and CLS', why: 'Correct. Loading, responsiveness and visual stability.' },
        { text: 'LCP, FID and CLS', why: 'FID was replaced by INP in March 2024.' },
        { text: 'TTFB, FCP and TTI', why: 'These are useful diagnostics, but not the Core Web Vitals.' },
        { text: 'Bundle size, request count and DOM size', why: 'These influence performance, but they are not user-experience metrics.' },
      ],
      answer: 0,
      explanation:
        'LCP (Largest Contentful Paint): how fast the main content appears, good is 2.5s or less. INP (Interaction to Next Paint): how quickly the page responds to input, good is 200ms or less. CLS (Cumulative Layout Shift): visual stability, good is 0.1 or less. Google measures them from real users at the 75th percentile.',
      docs: { title: 'web.dev: Web Vitals', url: 'https://web.dev/articles/vitals' },
    },
    {
      id: 'perf-lcp-1',
      prompt: 'The LCP element on your homepage is a large hero image. Which change helps LCP the most?',
      options: [
        { text: 'Serve it in a modern format at the right size, and do **not** lazy load it (give it high priority)', why: 'Correct. The browser should discover and download it as early as possible.' },
        { text: 'Add `loading="lazy"` to the hero image, so it does not block the rest of the page', why: 'Lazy loading the LCP image delays it, making LCP worse. Lazy load only below-the-fold images.' },
        { text: 'Load it with JavaScript after the page is ready, so the text can render first', why: 'The browser cannot discover it until JS runs, which delays LCP.' },
        { text: 'Make it a CSS background image, which browsers always download before any other image on the page', why: 'Background images are discovered later than `<img>` tags, so they usually load later.' },
      ],
      answer: 0,
      explanation:
        'LCP fixes: optimize and correctly size the hero image (AVIF/WebP, `srcset`/`sizes`), use `fetchpriority="high"` or preload it, render HTML on the server (SSR/SSG) so content is in the first response, serve from a CDN, and avoid render-blocking CSS/JS.',
      docs: { title: 'web.dev: Optimize LCP', url: 'https://web.dev/articles/optimize-lcp' },
    },
    {
      id: 'perf-cls-1',
      prompt: 'Content jumps down when an image above it finishes loading. Which metric suffers, and what is the fix?',
      options: [
        { text: 'CLS; set `width` and `height` (or `aspect-ratio`) so space is reserved before the image loads', why: 'Correct. The browser can lay out the page correctly from the start.' },
        { text: 'LCP; lazy load the image so that it no longer delays the largest element on the page', why: 'The symptom is layout shift (CLS), and lazy loading does not reserve space.' },
        { text: 'INP; wrap the component that renders the image in `useMemo` to avoid re-rendering', why: 'INP measures input responsiveness, not jumping content.' },
        { text: 'CLS; make the image much smaller in file size so that it finishes loading sooner', why: 'A smaller file loads faster but still causes a shift if no space is reserved.' },
      ],
      answer: 0,
      explanation:
        'Other CLS causes: ads and embeds without reserved space, content injected above existing content (banners), and web fonts swapping with different metrics. Fixes: reserve space, use `font-display` with metric-compatible fallbacks (or `next/font`), and insert dynamic content below the fold or in reserved slots.',
      docs: { title: 'web.dev: Optimize CLS', url: 'https://web.dev/articles/optimize-cls' },
    },
    {
      id: 'perf-inp-1',
      prompt: 'Clicking a filter button freezes the page for 600ms before anything changes. Which metric is affected, and which fix helps?',
      options: [
        { text: 'INP; break up the long task, ship less JavaScript, and avoid heavy re-renders (like with `useTransition`)', why: 'Correct. INP measures the delay between input and the next visual update.' },
        { text: 'CLS; add `width` and `height` to all the images, so that the layout no longer shifts after the click', why: 'Nothing is shifting; the page is unresponsive.' },
        { text: 'LCP; preload the hero image, so that the main content appears sooner after the click', why: 'LCP is about the initial load, not interactions later.' },
        { text: 'None; Core Web Vitals only measure page loading and do not measure interactions at all', why: 'INP is exactly the interaction metric.' },
      ],
      answer: 0,
      explanation:
        'The main thread can only do one thing at a time. A long JavaScript task blocks the browser from painting the response to a click. Fixes: split work into smaller chunks (yield to the main thread), defer non-urgent updates, reduce JavaScript (code splitting, removing heavy libraries), and avoid unnecessary re-renders.',
      docs: { title: 'web.dev: Optimize INP', url: 'https://web.dev/articles/optimize-inp' },
    },
    {
      id: 'perf-images-1',
      prompt: 'Which image format choice is generally best?',
      options: [
        { text: 'AVIF or WebP for photos (with fallbacks), SVG for logos and icons', why: 'Correct. Modern formats are much smaller; SVG is crisp at any size for vector art.' },
        { text: 'PNG for everything, because it is lossless and supported everywhere', why: 'PNG photos are huge. PNG is best for simple graphics needing lossless transparency, and SVG often beats it.' },
        { text: 'GIF for photos, because it is the most widely supported format', why: 'GIF supports only 256 colors and is very inefficient.' },
        { text: 'JPEG for logos and icons, because it gives the smallest files', why: 'JPEG compression blurs sharp edges and text, and has no transparency.' },
      ],
      answer: 0,
      explanation:
        'AVIF is usually the smallest, WebP has very broad support, JPEG/PNG are fallbacks. Use `<picture>` or `srcset` + `sizes` to serve the right size for each screen (or let `next/image` handle it). Sizing correctly is often a bigger win than the format.',
      docs: { title: 'MDN: Image file type and format guide', url: 'https://developer.mozilla.org/en-US/docs/Web/Media/Guides/Formats/Image_types' },
    },
    {
      id: 'perf-bundle-1',
      prompt: 'What is tree shaking?',
      options: [
        { text: 'The bundler removes exported code that is never imported, so it is not shipped', why: 'Correct. It works best with ES modules and named imports.' },
        { text: 'Re-ordering the DOM tree so that the browser can render the page faster', why: 'This is a build-time JavaScript optimization, not a DOM operation.' },
        { text: 'Randomly removing pieces of code to check whether anything still breaks', why: 'Tree shaking is a static analysis of imports and exports.' },
        { text: 'Splitting the bundle per route, so each page only loads its own code', why: 'That is code splitting. Tree shaking removes dead code.' },
      ],
      answer: 0,
      explanation:
        'Bundle size tools: code splitting (load code only when needed), tree shaking (drop unused exports), and avoiding heavy libraries for small tasks (for example a big date library just to format one date when `Intl.DateTimeFormat` is built in). Analyze bundles with a bundle analyzer to see what is actually shipped.',
      docs: { title: 'MDN: Tree shaking', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Tree_shaking' },
    },
    {
      id: 'perf-measure-2',
      prompt: 'What is the difference between lab data (Lighthouse) and field data (real-user data, CrUX)?',
      options: [
        { text: 'Lab data is a simulated test on one device and network; field data comes from real users', why: 'Correct. Google ranks using field data; lab data is great for debugging.' },
        { text: 'They are always identical, because Lighthouse uses the same data that CrUX collects', why: 'Real users have slower phones, worse networks and different behavior, so numbers often differ.' },
        { text: 'Field data is only available for sites that are built and deployed with Next.js', why: 'Field data comes from Chrome users and from your own RUM tooling, regardless of framework.' },
        { text: 'Lab data measures INP more accurately, because it clicks every button on the page', why: 'Lab tests have no real user interactions, so they cannot measure INP directly (Total Blocking Time is a lab proxy).' },
      ],
      answer: 0,
      explanation:
        'Use Lighthouse and the Chrome DevTools Performance panel to find and fix problems; use PageSpeed Insights (which shows both lab and CrUX field data) and real-user monitoring to know how real users experience the site.',
      docs: { title: 'web.dev: Lab and field data', url: 'https://web.dev/articles/lab-and-field-data-differences' },
    },
    {
      id: 'seo-basics-1',
      prompt: 'Which is **not** an on-page SEO best practice?',
      options: [
        { text: 'Rendering all page content only after JavaScript runs in the browser', why: 'Correct choice. Content missing from the initial HTML is harder and slower for crawlers to index, and hurts link previews.' },
        { text: 'A unique title and meta description written for each page on the site', why: 'This is a best practice; it controls how the page looks in search results.' },
        { text: 'Descriptive link text that says where a link goes, instead of "click here"', why: 'This is a best practice for both SEO and accessibility.' },
        { text: 'A canonical URL on each page so that duplicate content is not counted twice', why: 'This is a best practice when the same content is reachable at several URLs.' },
      ],
      answer: 0,
      explanation:
        'SEO checklist: unique title and description, clear heading structure, semantic HTML, descriptive links, alt text, `sitemap.xml` and `robots.txt`, canonical URLs, Open Graph tags for sharing, structured data (JSON-LD), fast mobile-friendly pages, and content in the initial HTML (a big reason to use SSR or SSG).',
      docs: { title: 'Google Search Central: SEO starter guide', url: 'https://developers.google.com/search/docs/fundamentals/seo-starter-guide' },
    },
    {
      id: 'seo-og-1',
      prompt: 'What are Open Graph tags for?',
      options: [
        { text: 'They set the title, description and image shown when a link is shared in social and chat apps', why: 'Correct. For example `og:title`, `og:description`, `og:image`.' },
        { text: 'They improve Core Web Vitals by telling the browser which resources to load first', why: 'They are metadata only and do not affect loading performance.' },
        { text: 'They tell search engine crawlers which pages on the site should not be indexed', why: 'That is `robots.txt` or the `robots` meta tag.' },
        { text: 'They define the page\'s heading structure, so screen readers can navigate it', why: 'Headings are defined with `h1` to `h6` in the body.' },
      ],
      answer: 0,
      explanation:
        'Without Open Graph tags, link previews are unpredictable or missing. Structured data (JSON-LD with schema.org types like Article, Product, BreadcrumbList) is different: it helps search engines understand the content and can enable rich results.',
      docs: { title: 'The Open Graph protocol', url: 'https://ogp.me/' },
    },
    {
      id: 'perf-cdn-1',
      prompt: 'Why does serving static pages from a CDN improve performance?',
      options: [
        { text: 'Files are cached on servers close to the user, so responses travel less far and skip rendering', why: 'Correct. Lower latency and faster Time To First Byte.' },
        { text: 'CDNs compress JavaScript into fewer lines, so the browser can parse it much faster', why: 'Minification happens at build time. A CDN is about location and caching.' },
        { text: 'CDNs make images higher resolution automatically, so they look sharp on any screen', why: 'They can optimize images, but they do not increase resolution.' },
        { text: 'CDNs run your React components faster, because their servers have more powerful CPUs', why: 'A CDN serves cached files; it does not execute your components.' },
      ],
      answer: 0,
      explanation:
        'This is why SSG and ISR are so fast: the HTML is generated once and cached at the edge. Proper `Cache-Control` headers decide how long browsers and CDNs can reuse responses. Hashed file names (`app.3f9a1c.js`) allow caching assets "forever" because any change creates a new URL.',
      docs: { title: 'MDN: CDN', url: 'https://developer.mozilla.org/en-US/docs/Glossary/CDN' },
    },
  ],
};
