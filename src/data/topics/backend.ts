import type { Topic } from '../types';

export const backend: Topic = {
  slug: 'backend',
  title: 'Node.js and back-end basics',
  blurb:
    'What Node.js is and how not to block it, modules, config and errors, and API design: resources, status codes, validation, idempotency, rate limiting, versioning and timeouts.',
  questions: [
    // --- Node.js ----------------------------------------------------------------------
    {
      id: 'node-what-1',
      prompt: 'What is Node.js?',
      options: [
        { text: 'A runtime that runs JavaScript outside the browser, using the V8 engine and an event loop for non-blocking I/O', why: 'Correct. Same language as the browser, different APIs: files, network, processes instead of the DOM.' },
        { text: 'A JavaScript framework for building web servers, in the same way that React is a framework for building UIs', why: 'Node is the runtime. Frameworks like Express, Fastify or Hono run on top of it.' },
        { text: 'A separate programming language that looks like JavaScript but compiles to machine code ahead of time', why: 'It runs ordinary JavaScript (and now TypeScript with types stripped), compiled just in time by V8.' },
        { text: 'A database that stores JSON documents and lets you query them with JavaScript functions instead of SQL', why: 'That sounds more like MongoDB. Node.js is a runtime, not a database.' },
      ],
      answer: 0,
      explanation:
        'Node.js takes Chrome\'s V8 engine and adds APIs for the file system, networking, processes and more, with an event loop (via libuv) so one thread can handle many connections while waiting on I/O. That makes it a good fit for APIs and real-time servers, and it is what runs your build tools (Vite, Next.js, npm). Deno and Bun are alternative runtimes with the same idea.',
      sayIt: 'Node.js is a JavaScript runtime outside the browser, built on V8 with an event loop for non-blocking I/O.',
      docs: { title: 'Node.js: Introduction to Node.js', url: 'https://nodejs.org/learn/getting-started/introduction-to-nodejs' },
    },
    {
      id: 'node-blocking-1',
      prompt: 'An API endpoint resizes large images with pure JavaScript code. While it runs, every other request to the server stalls. Why?',
      options: [
        { text: 'CPU-heavy JavaScript blocks the single main thread; move it to a worker thread, a queue or a native library', why: 'Correct. The event loop cannot serve other requests until the synchronous work finishes.' },
        { text: 'Node.js can only handle one request at a time in total, so every request always waits for the previous one', why: 'Node handles many concurrent requests fine as long as they mostly wait on I/O.' },
        { text: 'The endpoint is missing the `async` keyword; adding it makes the resize run in the background on its own', why: '`async` does not move work off the main thread. Synchronous code inside an async function still blocks.' },
        { text: 'The server needs more memory, because image work in Node.js is limited by the size of the available RAM', why: 'Memory is not the problem; the busy main thread is.' },
      ],
      answer: 0,
      explanation:
        'Node is great at waiting: while a database query or HTTP call is in flight, the thread serves other requests. But pure computation (image processing, big JSON parsing, crypto in a loop, a slow regex) holds the thread, so nothing else runs. Options: `worker_threads`, a job queue with separate workers, or native libraries like `sharp` that do the work on other threads.',
      sayIt: 'Node runs JavaScript on one main thread, so CPU-heavy work blocks every request; move it to worker threads, a queue or a native library.',
      docs: { title: 'Node.js: Don\'t block the event loop', url: 'https://nodejs.org/learn/asynchronous-work/dont-block-the-event-loop' },
    },
    {
      id: 'node-modules-1',
      prompt: 'What is the difference between CommonJS and ES modules in Node.js?',
      options: [
        { text: 'CommonJS uses `require` / `module.exports`; ES modules use `import` / `export` and are the standard today', why: 'Correct. `"type": "module"` in package.json (or `.mjs`) makes Node treat files as ES modules.' },
        { text: 'CommonJS is for code that runs in the browser, and ES modules are for code that only ever runs on the server', why: 'It is closer to the opposite: CommonJS came from Node, ES modules are the language standard used everywhere.' },
        { text: 'They are the same system, and `import` is only a shorter way of writing `require` that compiles to the same', why: 'They differ: ES modules load asynchronously, support top-level `await`, and are statically analyzable.' },
        { text: 'ES modules work only with TypeScript, so plain JavaScript projects in Node.js have to use CommonJS instead', why: 'Plain JavaScript in Node supports ES modules natively.' },
      ],
      answer: 0,
      explanation:
        'CommonJS (`const x = require(\'x\')`) was Node\'s original module system. ES modules (`import x from \'x\'`) are the JavaScript standard, shared with browsers, statically analyzable (which enables tree shaking) and able to use top-level `await`. New projects should use ES modules; you still meet CommonJS in older packages and config files (`.cjs`).',
      sayIt: 'CommonJS uses require and module.exports and is Node\'s older system; ES modules use import and export and are the standard.',
      docs: { title: 'Node.js docs: Determining the module system', url: 'https://nodejs.org/api/packages.html#determining-module-system' },
    },
    {
      id: 'node-env-1',
      prompt: 'What is a good practice for configuration such as the database URL and API keys in a Node.js service?',
      options: [
        { text: 'Read them from environment variables and validate them at startup, so a missing value fails fast', why: 'Correct. The same build runs everywhere, and a bad config crashes on boot instead of mid-request.' },
        { text: 'Hard-code them in a `config.ts` file in the repository, with separate values for development and production', why: 'Secrets in git leak through forks, logs and history, and every change needs a new commit.' },
        { text: 'Read `process.env` wherever a value is needed, and fall back to an empty string if the variable is missing', why: 'Silent fallbacks turn a config mistake into a confusing bug much later.' },
        { text: 'Store them in the database, so that the application can load its own database URL when it first starts up', why: 'The app needs the database URL before it can read the database.' },
      ],
      answer: 0,
      explanation:
        'The Twelve-Factor App calls this "config in the environment": the same code and build run in every environment, and only the env vars change. Parse them once in one module (for example with a Zod schema) and export a typed `env` object, so the rest of the code never touches raw `process.env`. Keep `.env` files out of git and commit a `.env.example` with the names but no values. Node can load a file with `node --env-file=.env`.',
      example: {
        lang: 'ts',
        code: `import { z } from 'zod';

const Env = z.object({
  DATABASE_URL: z.string().url(),
  PORT: z.coerce.number().default(3000),
  STRIPE_SECRET_KEY: z.string().min(1),
});

export const env = Env.parse(process.env); // throws on startup if invalid`,
      },
      sayIt: 'Keep config in environment variables, validate it once at startup, and fail fast if anything is missing.',
      docs: { title: 'The Twelve-Factor App: Config', url: 'https://12factor.net/config' },
    },
    {
      id: 'node-lockfile-1',
      prompt: 'Why commit `package-lock.json` and use `npm ci` in CI and deploys?',
      options: [
        { text: 'The lockfile pins the exact version of every dependency, and `npm ci` installs exactly that, so builds are repeatable', why: 'Correct. Everyone gets the same dependency tree, including nested packages.' },
        { text: 'The lockfile stops packages from being installed at all unless an administrator has approved each one in advance', why: 'It records versions; it does not approve packages.' },
        { text: '`npm ci` installs the newest version of every package, so CI always tests the code against the latest releases', why: 'It does the opposite: it installs exactly what the lockfile says and fails if package.json disagrees.' },
        { text: 'The lockfile is only needed for publishing packages to npm; applications can safely leave it out of git', why: 'Applications benefit the most, because they are what gets deployed.' },
      ],
      answer: 0,
      explanation:
        '`package.json` holds ranges like `^1.4.0`, so two installs a week apart can get different versions. The lockfile records the exact resolved tree. `npm install` may update the lockfile; `npm ci` deletes `node_modules`, installs exactly from the lockfile, and fails if it does not match `package.json`, which is what you want in automated builds. Update dependencies on purpose (Renovate, Dependabot) and review the diff.',
      sayIt: 'Commit the lockfile so every install gets the same exact versions, and use npm ci in CI to install exactly that.',
      docs: { title: 'npm docs: npm ci', url: 'https://docs.npmjs.com/cli/commands/npm-ci/' },
    },
    {
      id: 'node-middleware-1',
      prompt: 'In a server framework like Express, what is middleware?',
      options: [
        { text: 'Functions that run in order on each request before the route handler, for shared work like auth, logging or parsing', why: 'Correct. Each one can change the request, end it early, or pass it on with `next()`.' },
        { text: 'A separate server that sits between the browser and your app, and that you have to deploy and run on its own', why: 'That describes a proxy or load balancer. Middleware runs inside your app.' },
        { text: 'The database layer of the application, which every route handler has to go through to read or write data', why: 'Data access is a separate concern; middleware handles cross-cutting request work.' },
        { text: 'Code that runs once when the server starts, to connect to the database and to load the configuration', why: 'Startup code runs once; middleware runs on every request it matches.' },
      ],
      answer: 0,
      explanation:
        'Middleware lets you write cross-cutting logic once: parse JSON bodies, attach the current user, log requests, add security headers, enforce rate limits. Order matters, because each runs in sequence. Error-handling middleware (with four arguments in Express) goes last and turns thrown errors into responses. Next.js Proxy (formerly Middleware) is a similar idea at the routing level.',
      example: {
        lang: 'ts',
        code: `app.use(express.json());           // parse bodies
app.use(requestLogger);            // log every request
app.use('/api/admin', requireAdmin); // guard a group of routes

app.get('/api/admin/stats', statsHandler);`,
      },
      sayIt: 'Middleware is a chain of functions that runs on each request before the handler, for shared work like parsing, auth and logging.',
      docs: { title: 'Express docs: Using middleware', url: 'https://expressjs.com/en/guide/using-middleware/' },
    },
    {
      id: 'node-errors-1',
      prompt: 'An unexpected error is thrown while handling an API request. What should the response look like?',
      options: [
        { text: 'A `500` with a generic message and a request ID; the full error and stack trace go to the server logs only', why: 'Correct. The client gets something useful to report, and internals stay private.' },
        { text: 'A `200` with `{ "error": "..." }` in the body, so that the client code never has to deal with failed requests', why: 'A 200 for a failure breaks clients, caches, retries and monitoring, which all read the status code.' },
        { text: 'A `500` with the full stack trace in the body, so that the developers can debug the problem straight away', why: 'Stack traces reveal file paths, library versions and logic to attackers.' },
        { text: 'No response at all: let the process crash, so that the process manager restarts it in a clean state', why: 'Other in-flight requests die too, and the client hangs until it times out.' },
      ],
      answer: 0,
      explanation:
        'Use one central error handler: known errors (validation, not found, forbidden) map to the right 4xx status with a clear message; anything unexpected becomes a `500` with a generic body. Log the details with a request ID, and include that ID in the response so a user report can be matched to the log line. A consistent error shape (for example RFC 9457 "problem details") makes clients simpler.',
      sayIt: 'Return a generic 500 with a request ID for unexpected errors, and keep stack traces in the server logs.',
      docs: { title: 'Express docs: Error handling', url: 'https://expressjs.com/en/guide/error-handling/' },
    },
    {
      id: 'node-logging-1',
      prompt: 'What makes server logs useful in production?',
      options: [
        { text: 'Structured (JSON) entries with a level, a request ID and context, and never passwords, tokens or card numbers', why: 'Correct. You can search and filter them, follow one request, and they do not leak secrets.' },
        { text: 'Logging the complete request body and headers on every request, so that nothing is ever missing later on', why: 'That logs passwords, tokens and personal data, and floods the log storage.' },
        { text: 'Plain `console.log` strings with as much detail as possible, written in whatever format each developer likes', why: 'Free-form text is hard to search, filter and alert on across many servers.' },
        { text: 'Logging only fatal errors, because every other message is noise that slows the server down for no reason', why: 'Without info and warning logs you cannot reconstruct what happened before the error.' },
      ],
      answer: 0,
      explanation:
        'In production, logs go to a system that searches across all instances, so they should be machine-readable: `{"level":"error","requestId":"abc","userId":42,"msg":"payment failed"}`. Libraries like pino do this. Use levels (debug, info, warn, error), add a request ID to every line of a request, and redact sensitive fields. Logs, metrics and traces together are called observability.',
      sayIt: 'Good logs are structured JSON with levels and request IDs, and they never contain secrets or sensitive personal data.',
      docs: { title: 'OWASP: Logging cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Logging_Cheat_Sheet.html' },
    },

    // --- API design -------------------------------------------------------------------
    {
      id: 'api-rest-resources-1',
      prompt: 'Which set of endpoints follows common REST conventions for a user\'s orders?',
      options: [
        { text: '`GET /users/42/orders`, `POST /users/42/orders`, `GET /orders/7`, `PATCH /orders/7`', why: 'Correct. URLs name resources (plural nouns) and the HTTP method says what to do.' },
        { text: '`GET /getUserOrders?id=42`, `POST /createOrder`, `POST /updateOrder?id=7`', why: 'Verbs in URLs duplicate what HTTP methods already express, and every endpoint becomes a special case.' },
        { text: '`POST /api` with `{ "action": "getOrders", "userId": 42 }` for every operation', why: 'One endpoint for everything loses HTTP caching, status codes and clear logs. That is RPC, not REST.' },
        { text: '`GET /users/42/orders/delete/7` to remove an order, so it can be done from a link', why: 'A GET must never change data. Crawlers and prefetching follow links.' },
      ],
      answer: 0,
      explanation:
        'REST models the API as resources: collections (`/orders`) and items (`/orders/7`), with methods as verbs: `GET` reads, `POST` creates, `PUT` replaces, `PATCH` updates part, `DELETE` removes. Nest only one level for ownership (`/users/42/orders`). Filtering, sorting and pagination go in the query string (`/orders?status=paid&limit=20`). Consistency matters more than any single rule.',
      sayIt: 'REST URLs name resources as plural nouns, and the HTTP method says the action: GET reads, POST creates, PATCH updates, DELETE removes.',
      docs: { title: 'Microsoft: RESTful web API design', url: 'https://learn.microsoft.com/en-us/azure/architecture/best-practices/api-design' },
    },
    {
      id: 'api-status-create-1',
      prompt: 'A `POST /orders` request creates an order successfully. Which response fits best?',
      options: [
        { text: '`201 Created`, with the new order in the body and a `Location: /orders/123` header', why: 'Correct. 201 says a resource was created and Location says where it lives.' },
        { text: '`200 OK` with an empty body, since the client already knows what it sent to the server', why: 'The client needs the new ID and any server-set fields (timestamps, status). 201 is more precise.' },
        { text: '`204 No Content`, because a successful creation should never return any data at all', why: '204 fits a successful request with nothing to return, such as a DELETE, not a create.' },
        { text: '`302 Found`, redirecting the client to the page that lists all of the existing orders', why: 'Redirects are for browsers navigating, not for API responses to a create.' },
      ],
      answer: 0,
      explanation:
        'Common success codes: `200 OK` (a normal response with a body), `201 Created` (something new was made, usually from `POST`), `202 Accepted` (queued to be done later), `204 No Content` (success, nothing to return, typical for `DELETE`). Using the precise code lets clients, proxies and monitoring understand results without parsing the body.',
      sayIt: 'A successful create returns 201 Created with the new resource and a Location header; 204 is for success with nothing to return.',
      docs: { title: 'MDN: 201 Created', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/201' },
    },
    {
      id: 'api-status-conflict-1',
      prompt: 'A sign-up request is well formed, but the email is already registered. Which status code fits best?',
      options: [
        { text: '`409 Conflict`, since the request clashes with the current state of the server', why: 'Correct. The input is valid, but it conflicts with an existing resource.' },
        { text: '`500 Internal Server Error`, because the database rejected the insert', why: 'A 5xx means the server failed. Here the server worked fine; the request conflicts.' },
        { text: '`401 Unauthorized`, because the user is not logged in when they sign up', why: '401 means "you need to authenticate". Signing up does not require being logged in.' },
        { text: '`404 Not Found`, because no account was created for this sign-up request', why: '404 means the target resource does not exist, which is not the problem.' },
      ],
      answer: 0,
      explanation:
        'Rough guide to 4xx codes: `400` the request is malformed (bad JSON, missing field), `401` not authenticated, `403` authenticated but not allowed, `404` not found, `409` conflicts with current state (duplicate, edit on a stale version), `422` well formed but fails validation rules (some APIs use 400 for this), `429` too many requests. 4xx means "the client should change something"; 5xx means "the server failed, retrying may help".',
      sayIt: 'Use 409 Conflict when a valid request clashes with existing data, like a duplicate email; 4xx is the client\'s problem, 5xx is the server\'s.',
      docs: { title: 'MDN: 409 Conflict', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/409' },
    },
    {
      id: 'api-validation-1',
      prompt: 'The sign-up form already validates the email and password in the browser. Does the API still need to validate them?',
      options: [
        { text: 'Yes. Anyone can call the API directly, so the server must validate every input, ideally with a schema', why: 'Correct. Client checks are for user experience; server checks are for correctness and security.' },
        { text: 'No. The browser checks are enough, because the API is only ever called by your own front-end code', why: 'The API is public the moment it is deployed: curl, scripts and DevTools can all call it.' },
        { text: 'Only for passwords, because emails cannot cause harm and the database will accept anything in that field', why: 'Every input can be wrong or malicious: types, lengths, formats, extra fields.' },
        { text: 'No, as long as the request is sent over HTTPS, because HTTPS stops anyone from changing the request body', why: 'HTTPS protects data in transit; the sender can still put anything in it.' },
      ],
      answer: 0,
      explanation:
        'Validate at the boundary: parse the body with a schema (Zod, Valibot, or the framework\'s own) and reject anything that does not match with a `400` or `422` and a clear message per field. Prefer allow-lists (expected fields, types, lengths, formats) over trying to block bad characters. Sharing the same schema between client and server keeps both in sync. Then authorization: valid input still needs a permission check.',
      example: {
        lang: 'ts',
        code: `const SignUp = z.object({
  email: z.string().email().max(254),
  password: z.string().min(12).max(128),
});

app.post('/api/sign-up', (req, res) => {
  const result = SignUp.safeParse(req.body);
  if (!result.success) return res.status(400).json({ errors: result.error.flatten() });
  // result.data is typed and safe to use
});`,
      },
      sayIt: 'Always validate input on the server with a schema, because anyone can call the API directly; client checks are only for user experience.',
      docs: { title: 'OWASP: Input validation cheat sheet', url: 'https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html' },
    },
    {
      id: 'api-idempotency-1',
      prompt: 'A mobile app sends `POST /payments`, the connection drops, and the app retries. How do you avoid charging the customer twice?',
      options: [
        { text: 'The client sends an idempotency key with the request; the server stores it and returns the first result on a retry', why: 'Correct. The same key means the same operation, so a retry cannot create a second payment.' },
        { text: 'Tell the app never to retry failed requests, so a payment request is only ever sent to the server one time', why: 'Then a dropped connection leaves the user unsure whether they paid. Retries are needed; they must be safe.' },
        { text: 'Switch the endpoint from `POST` to `GET`, because `GET` requests are idempotent and safe to retry anyway', why: 'GET must not change data. Changing the method does not make a payment safe to repeat.' },
        { text: 'Reject any payment whose amount matches an earlier one from the same user made within the last ten minutes', why: 'Two real purchases can have the same amount; this blocks legitimate payments.' },
      ],
      answer: 0,
      explanation:
        '`GET`, `PUT` and `DELETE` are idempotent by definition (repeating them has the same effect), but `POST` is not. For operations that must happen once, the client generates a unique key (a UUID) per logical operation and sends it in a header like `Idempotency-Key`. The server records the key with the result; a repeat with the same key returns the stored result instead of acting again. Stripe\'s API is the well-known example.',
      sayIt: 'Make retries safe with an idempotency key: the server remembers the key and returns the first result instead of acting twice.',
      docs: { title: 'Stripe docs: Idempotent requests', url: 'https://docs.stripe.com/api/idempotent_requests' },
    },
    {
      id: 'api-rate-limit-1',
      prompt: 'What is rate limiting on an API, and how should a limited request be answered?',
      options: [
        { text: 'Capping how many requests a client can make in a time window; answer `429 Too Many Requests` with `Retry-After`', why: 'Correct. It protects against abuse and overload, and tells the client when to try again.' },
        { text: 'Slowing every response down on purpose by a fixed delay, so that no client can ever overload the server', why: 'That punishes every user equally and does not stop a determined abuser.' },
        { text: 'Limiting the size of each response body, so the API never sends more than a fixed number of bytes at a time', why: 'Response size limits are a different concern (pagination).' },
        { text: 'Capping the number of requests per client, and answering any request over the limit with `500` so it stops', why: 'A 500 says the server failed, which makes clients retry immediately. 429 is the right code.' },
      ],
      answer: 0,
      explanation:
        'Rate limits protect login and sign-up from brute force, expensive endpoints from overload, and paid APIs from overuse. Limit by user or API key when known, otherwise by IP. With several server instances, keep the counters in a shared store (such as Redis), or every instance allows the full limit. Common algorithms are fixed window, sliding window and token bucket. Platforms and gateways often provide this, so you may not have to build it.',
      sayIt: 'Rate limiting caps requests per client per time window, and over-limit requests get 429 Too Many Requests with Retry-After.',
      docs: { title: 'MDN: 429 Too Many Requests', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Status/429' },
    },
    {
      id: 'api-versioning-1',
      prompt: 'Mobile apps already in users\' hands call your API. You need to rename a field in a response. What is the safe approach?',
      options: [
        { text: 'Make it additive: add the new field, keep the old one, and remove it only after old clients stop using it', why: 'Correct. Old clients keep working, new clients use the new field. A new API version is the heavier option.' },
        { text: 'Rename the field and deploy the change, then ask every user to update the app from the app store that day', why: 'Many users never update promptly, so their app breaks on the day you deploy.' },
        { text: 'Rename the field and add a note to the changelog, because clients are expected to read it before deploys', why: 'Installed apps cannot react to a changelog. The old code is already on the device.' },
        { text: 'Return both names only for requests that come from iPhones, since Android apps update themselves anyway', why: 'Neither platform guarantees updates, and splitting by platform is fragile.' },
      ],
      answer: 0,
      explanation:
        'Breaking changes (removing or renaming fields, changing types or meanings) break clients you do not control. Prefer additive changes and deprecate the old field, using usage metrics to see when it is safe to remove. When a real break is needed, version the API, such as `/v2/orders` or a version header, and support the old version for a stated period. Web front ends deploy with the API, but mobile apps and third-party integrations do not.',
      sayIt: 'Avoid breaking clients: add new fields alongside old ones and remove the old ones later, or ship a new API version for real breaks.',
      docs: { title: 'Stripe blog: API versioning', url: 'https://stripe.com/blog/api-versioning' },
    },
    {
      id: 'api-timeouts-1',
      prompt: 'Your API calls a third-party service that sometimes hangs. What should your code do?',
      options: [
        { text: 'Set a timeout on the call, and retry only safe requests a few times with exponential backoff and jitter', why: 'Correct. Timeouts stop hangs from piling up; backoff and jitter stop retries from overloading the service.' },
        { text: 'Wait as long as it takes, because the third-party service will answer eventually and the data is needed', why: 'Each hanging call holds a connection and memory. Enough of them take your own service down.' },
        { text: 'Retry right away in a tight loop until it succeeds, so that the user gets the data as soon as possible', why: 'Instant retries from many servers hammer a struggling service and keep it down.' },
        { text: 'Retry every request at least three times, including payments, because more attempts mean more success', why: 'Retrying non-idempotent requests can repeat side effects like charges, unless you use idempotency keys.' },
      ],
      answer: 0,
      explanation:
        '`fetch` has no timeout by default; pass `signal: AbortSignal.timeout(5000)`. Retry only when it is safe (idempotent requests, or ones with an idempotency key) and only for errors that may pass (timeouts, `502`/`503`/`429`), waiting longer each time (exponential backoff) with some randomness (jitter) so clients do not retry in sync. For a dependency that is clearly down, a circuit breaker stops calling it for a while and fails fast.',
      example: {
        lang: 'ts',
        code: `const res = await fetch('https://api.example.com/rates', {
  signal: AbortSignal.timeout(5000), // give up after 5 seconds
});`,
      },
      sayIt: 'Always set timeouts on outgoing calls, and retry only safe requests with exponential backoff and jitter.',
      docs: { title: 'AWS Builders\' Library: Timeouts, retries and backoff with jitter', url: 'https://builder.aws.com/content/3EumjoZascWd1oZiEgL8ORlv3qE/timeouts-retries-and-backoff-with-jitter' },
    },
  ],
};
