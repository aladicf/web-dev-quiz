import type { Topic } from '../types';

export const webPlatform: Topic = {
  slug: 'web-platform',
  title: 'Web platform: HTTP, APIs, security, storage',
  blurb: 'Status codes, REST, caching, CORS, XSS, CSRF, cookies and browser storage. The web platform fundamentals behind every framework.',
  extra: true,
  questions: [
    {
      id: 'http-status-1',
      prompt: 'A logged-in user tries to open an admin page they are not allowed to see. Which status code fits best?',
      options: [
        { text: '403 Forbidden', why: 'Correct. The server knows who you are, but you lack permission.' },
        { text: '401 Unauthorized', why: 'Despite the name, 401 means "not authenticated": the server does not know who you are (missing or invalid credentials).' },
        { text: '404 Not Found', why: 'Some apps return 404 to hide that the page exists, but semantically the resource exists and access is denied.' },
        { text: '500 Internal Server Error', why: '5xx codes mean the server failed. Nothing failed here; the request was refused on purpose.' },
      ],
      answer: 0,
      explanation:
        'Status code families: 2xx success (200 OK, 201 Created, 204 No Content), 3xx redirects (301 permanent, 302/307 temporary, 304 Not Modified), 4xx client errors (400 Bad Request, 401 unauthenticated, 403 forbidden, 404 not found, 409 conflict, 422 validation failed, 429 too many requests), 5xx server errors (500, 502 Bad Gateway, 503 Service Unavailable).',
      docs: { title: 'MDN: 403 Forbidden', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/403' },
    },
    {
      id: 'http-methods-1',
      prompt: 'Which HTTP method is meant to replace a resource completely and is idempotent?',
      options: [
        { text: 'PUT', why: 'Correct. Sending the same PUT twice leaves the server in the same state.' },
        { text: 'POST', why: 'POST creates resources or triggers actions and is not idempotent: sending it twice can create two orders.' },
        { text: 'GET', why: 'GET is idempotent but only reads data; it must not change anything.' },
        { text: 'PATCH', why: 'PATCH applies a partial update; it is not guaranteed to be idempotent.' },
      ],
      answer: 0,
      explanation:
        'REST mapping: GET /posts (list), GET /posts/42 (read), POST /posts (create), PUT /posts/42 (replace), PATCH /posts/42 (partial update), DELETE /posts/42 (delete). "Idempotent" means repeating the request has the same effect as doing it once, which matters for safe retries.',
      docs: { title: 'MDN: PUT', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Methods/PUT' },
    },
    {
      id: 'http-rest-graphql-1',
      prompt: 'What is a main difference between REST and GraphQL?',
      options: [
        { text: 'GraphQL clients ask one endpoint for exactly the fields they need; REST has many URLs with fixed shapes', why: 'Correct. GraphQL reduces over- and under-fetching; REST is simpler and caches easily over HTTP.' },
        { text: 'GraphQL is a database that stores data as a graph, while REST is a protocol for querying SQL tables', why: 'GraphQL is a query language for APIs; it sits in front of any data source.' },
        { text: 'REST only works with XML responses, while GraphQL was created to return JSON instead', why: 'REST APIs most commonly use JSON.' },
        { text: 'GraphQL cannot be used with React, so React apps have to talk to REST APIs instead', why: 'It is widely used with React through clients like Apollo or urql.' },
      ],
      answer: 0,
      explanation:
        'Trade-offs: REST is simple, uses standard HTTP caching and status codes. GraphQL is flexible and strongly typed, great when many clients need different shapes of data, but needs more tooling and caching is more complex. Payload CMS offers both, plus its Local API.',
      docs: { title: 'GraphQL: Learn', url: 'https://graphql.org/learn/' },
    },
    {
      id: 'http-cache-1',
      prompt: 'Your build outputs `app.3f9a1c.js` (a content hash in the name). What `Cache-Control` header is ideal for it?',
      options: [
        { text: '`public, max-age=31536000, immutable`', why: 'Correct. The URL changes whenever the content changes, so the file can be cached for a year.' },
        { text: '`no-store`', why: 'This disables caching entirely, so users re-download unchanged files on every visit.' },
        { text: '`max-age=0` on every asset', why: 'That forces revalidation on each use, which wastes requests for files that never change.' },
        { text: 'No header; browsers figure it out', why: 'Heuristic caching is unpredictable. Be explicit.' },
      ],
      answer: 0,
      explanation:
        'Hashed assets: cache forever. HTML documents: short cache or revalidate (`no-cache` means "check with the server before using", not "do not cache"), so users pick up new deployments. `ETag` with `304 Not Modified` lets the browser confirm a cached copy is still valid without downloading it again.',
      docs: { title: 'MDN: Cache-Control', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control' },
    },
    {
      id: 'sec-cors-1',
      prompt: 'Your front end at `app.example.com` calls `api.other.com` and the browser shows a CORS error. What is going on?',
      options: [
        { text: 'The browser won\'t let you read the response, because the API sent no `Access-Control-Allow-Origin` for you', why: 'Correct. CORS is enforced by the browser and configured on the server.' },
        { text: 'Your front-end code has a syntax error, and the browser reports it as a CORS error instead', why: 'CORS is about cross-origin permissions, not syntax.' },
        { text: 'You can fix it for good by adding an `Access-Control-Allow-Origin` header to your fetch request', why: 'The permission must come from the API server\'s response headers. Clients cannot grant themselves access.' },
        { text: 'CORS protects the API server from every attacker, so the server rejected the request itself', why: 'CORS protects users\' browsers. Tools like curl ignore CORS, so it is not API authentication.' },
      ],
      answer: 0,
      explanation:
        'Same-origin policy: scripts can only read responses from the same scheme, host and port unless the other server opts in with CORS headers. For non-simple requests (for example JSON with custom headers or PUT/DELETE), the browser first sends a preflight `OPTIONS` request. Fixes: configure CORS on the API, or call it through your own server (a proxy or route handler).',
      docs: { title: 'MDN: CORS', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/CORS' },
    },
    {
      id: 'sec-xss-1',
      prompt: 'What is XSS (cross-site scripting)?',
      options: [
        { text: 'An attacker gets their script to run in other users\' browsers, usually via unescaped user content', why: 'Correct. The script can then steal data or act as the user.' },
        { text: 'Styling conflicts between two CSS files on the same site that override each other\'s rules', why: 'XSS is a security vulnerability, not a CSS issue.' },
        { text: 'Any request that one website sends to another website\'s API, which browsers block by default', why: 'That describes cross-origin requests (CORS), a different topic.' },
        { text: 'Overloading a web server with so many requests that it stops responding to real users', why: 'That is a denial-of-service attack.' },
      ],
      answer: 0,
      explanation:
        'React escapes values rendered with `{ }` by default, which prevents most XSS. Danger zones: `dangerouslySetInnerHTML` (sanitize with a library like DOMPurify first), `href` values from user input (block `javascript:` URLs), and `innerHTML` in plain JS. A Content Security Policy (CSP) adds a second layer of defense.',
      docs: { title: 'OWASP: XSS prevention cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross_Site_Scripting_Prevention_Cheat_Sheet.html' },
    },
    {
      id: 'sec-csrf-1',
      prompt: 'Which measure defends against CSRF (cross-site request forgery)?',
      options: [
        { text: '`SameSite=Lax` (or Strict) session cookies, plus CSRF tokens for state-changing requests', why: 'Correct. This stops other sites from making authenticated requests on the user\'s behalf.' },
        { text: 'Escaping all HTML output, so that injected scripts are shown as plain text instead', why: 'That defends against XSS, not CSRF.' },
        { text: 'Using HTTPS only, so that requests cannot be read or changed on the network', why: 'HTTPS protects data in transit, but a forged request over HTTPS is still forged.' },
        { text: 'Minifying the JavaScript, so attackers cannot read the code that sends requests', why: 'Minification has no security effect.' },
      ],
      answer: 0,
      explanation:
        'CSRF tricks a logged-in user\'s browser into sending a request to your site (for example a hidden form on an evil page) with the user\'s cookies attached automatically. `SameSite` cookies stop the browser from attaching cookies to most cross-site requests; tokens prove the request came from your own page. Also: never change data with GET requests.',
      docs: { title: 'OWASP: CSRF prevention cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Cross-Site_Request_Forgery_Prevention_Cheat_Sheet.html' },
    },
    {
      id: 'sec-cookies-1',
      prompt: 'Which cookie flags should an authentication session cookie have?',
      options: [
        { text: '`HttpOnly`, `Secure`, and `SameSite=Lax` (or Strict)', why: 'Correct. Not readable by JS, only sent over HTTPS, and not sent on most cross-site requests.' },
        { text: 'None at all; flags only slow the browser down', why: 'Flags have no meaningful performance cost and are essential for security.' },
        { text: 'None; store the session in localStorage instead', why: 'Any script on the page (including injected XSS) can read localStorage. `HttpOnly` cookies are out of JS\'s reach.' },
        { text: 'Only `Expires`, so the session ends on time', why: 'Expiry matters, but without the security flags the cookie is exposed.' },
      ],
      answer: 0,
      explanation:
        '`HttpOnly` limits damage from XSS (the token cannot be read by scripts). `Secure` prevents sending it over plain HTTP. `SameSite` mitigates CSRF. Keep session lifetimes reasonable and rotate session IDs after login.',
      docs: { title: 'MDN: Cookie security', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Guides/Cookies#security' },
    },
    {
      id: 'storage-1',
      prompt: 'What is the difference between localStorage and sessionStorage?',
      options: [
        { text: 'localStorage persists until cleared; sessionStorage lasts only for the tab\'s session', why: 'Correct. Both store strings per origin, synchronously.' },
        { text: 'sessionStorage is sent to the server with every request, just like a cookie is', why: 'Neither is sent automatically. Cookies are what the browser sends with requests.' },
        { text: 'localStorage can store objects directly, while sessionStorage can only store strings', why: 'Both store strings only. Use `JSON.stringify` and `JSON.parse`.' },
        { text: 'localStorage is shared across all websites, while sessionStorage is per website', why: 'Storage is isolated per origin (scheme + host + port).' },
      ],
      answer: 0,
      explanation:
        'Browser storage options: cookies (small, sent with requests, can be HttpOnly), localStorage (around 5MB, persistent, synchronous), sessionStorage (per tab), IndexedDB (large, async, structured data). Wrap storage access in try/catch, since it can throw in private modes or when full, and never store secrets in it.',
      docs: { title: 'MDN: Web Storage API', url: 'https://developer.mozilla.org/en-US/docs/Web/API/Web_Storage_API' },
    },
    {
      id: 'browser-render-1',
      prompt: 'Why is a regular `<script src="app.js">` in the `<head>` bad for page load, and what fixes it?',
      options: [
        { text: 'It blocks HTML parsing while it downloads and runs; add `defer` (or use `type="module"`)', why: 'Correct. `defer` downloads in parallel and runs after parsing, in order.' },
        { text: 'Scripts in the head are ignored by the browser, so the code has to move into the CSS', why: 'Scripts in the head do run, which is the problem: they block.' },
        { text: 'It makes the script run twice: once in the head, and again when the body has loaded', why: 'It runs once, just at a bad time for performance.' },
        { text: 'Nothing is wrong with it; the browser downloads it in parallel and never waits for it', why: 'A parser-blocking script delays first render and hurts LCP.' },
      ],
      answer: 0,
      explanation:
        '`defer`: download in parallel, execute after HTML is parsed, in document order (best for app code). `async`: download in parallel, execute as soon as ready, in any order (fine for independent scripts like analytics). Render-blocking resources are a common cause of poor LCP.',
      docs: { title: 'MDN: The script element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/script' },
    },
    {
      id: 'browser-dom-1',
      prompt: 'What happens between typing a URL and seeing the page, in short?',
      options: [
        { text: 'DNS, a TCP/TLS connection, the HTTP request and response, then parse, build DOM/CSSOM, layout, paint, JS', why: 'Correct. This order is the core of how a page loads.' },
        { text: 'The browser downloads the whole website, every page and asset, and only then displays it', why: 'Browsers stream and parse HTML progressively, requesting sub-resources as they discover them.' },
        { text: 'The server renders the page into pixels and sends them directly to the user\'s screen', why: 'The server sends HTML, CSS, JS and assets; the browser renders the pixels.' },
        { text: 'JavaScript always runs first, before any of the HTML or CSS on the page has been parsed by the browser', why: 'HTML parsing starts first; scripts run when encountered (or later with defer/async).' },
      ],
      answer: 0,
      explanation:
        'A good answer goes: resolve the domain (DNS, with caching), open a connection (TCP + TLS for HTTPS, or QUIC for HTTP/3), send the request, receive HTML, parse it into the DOM while fetching CSS, JS and images, build the CSSOM, combine them into the render tree, calculate layout, paint, and composite. JavaScript can modify the DOM and trigger layout again. Each step is a place where performance can be improved.',
      docs: { title: 'MDN: How browsers work', url: 'https://developer.mozilla.org/en-US/docs/Web/Performance/Guides/How_browsers_work' },
    },
  ],
};
