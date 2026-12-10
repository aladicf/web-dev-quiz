# Web Developer Quiz

An Astro quiz site for learning and testing web development knowledge: JavaScript, TypeScript, React, TanStack Query, Next.js, headless CMS, HTML/CSS, accessibility, performance/SEO, authentication, Git, CI/CD and deployment (including Docker basics), testing, software design and architecture, web platform basics (HTTP, security, storage), Node.js and back-end API design, and databases and SQL.

## Run it

```bash
pnpm install
pnpm dev
```

Open http://localhost:4321.

Checks (Node 22.18 or newer, which runs TypeScript directly):

```bash
pnpm test             # review schedule and answer-position logic (node --test)
pnpm lint:questions   # question data: empty fields, broken `code`/**bold** markup, missing docs links, giveaway option lengths
pnpm check            # types (astro check)
```
