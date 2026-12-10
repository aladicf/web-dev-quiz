import type { Topic } from '../types';

export const cms: Topic = {
  slug: 'cms',
  title: 'Headless CMS and Payload',
  blurb: 'What "headless" means, Payload\'s building blocks and good content modeling.',
  questions: [
    {
      id: 'cms-headless-1',
      prompt: 'What makes a CMS "headless"?',
      options: [
        { text: 'It only manages content and exposes it through an API; it has no built-in front end', why: 'Correct. The "head" (the presentation layer) is removed, so developers build it however they want.' },
        { text: 'It has no admin interface for editors, so content has to be added through code', why: 'Headless CMSs still have an admin UI. What is missing is the public website rendering.' },
        { text: 'It runs without a database and stores all content as files in the repository', why: 'Most headless CMSs store content in a database.' },
        { text: 'It can only be used by one website, so each site needs its own separate CMS', why: 'The opposite: one content source can feed a website, an app, a newsletter and more.' },
      ],
      answer: 0,
      explanation:
        'Traditional CMSs (like classic WordPress) both manage content and render the site with themes. A headless CMS separates the two: editors work in the admin panel, developers fetch structured content via REST, GraphQL or a local API and render it with React/Next.js. Trade-offs: more setup, editors cannot invent new layouts unless developers model them, and previewing drafts needs extra work.',
      sayIt: 'A headless CMS separates content from presentation. Editors manage structured content, my front end consumes it through typed queries, and publishing triggers revalidation.',
      docs: { title: 'Wikipedia: Headless content management system', url: 'https://en.wikipedia.org/wiki/Headless_content_management_system' },
    },
    {
      id: 'cms-headless-2',
      prompt: 'Which is a genuine **trade-off** of going headless?',
      options: [
        { text: 'Editors cannot freely create new layouts unless developers have modeled them (for example as blocks)', why: 'Correct. Flexibility for editors has to be designed in.' },
        { text: 'You are locked into one front-end technology, chosen when the CMS is first set up', why: 'Front-end freedom is a main benefit of headless.' },
        { text: 'Content cannot be reused across channels like the website, the mobile app and email', why: 'Reuse across website, app and other channels is a key benefit.' },
        { text: 'The public site has to be server-rendered on every single request, so the pages can never be static', why: 'Headless sites are often static or cached, which is fast and secure.' },
      ],
      answer: 0,
      explanation:
        'Other trade-offs: more initial setup (hosting the front end and the CMS, wiring them up) and preview of unpublished changes needs extra configuration (draft mode, live preview). Knowing the trade-offs, not just the benefits, is what makes the choice a good one.',
      docs: { title: 'Wikipedia: Headless content management system', url: 'https://en.wikipedia.org/wiki/Headless_content_management_system' },
    },
    {
      id: 'cms-payload-1',
      prompt: 'Which statement about Payload CMS is accurate?',
      options: [
        { text: 'It is open source and TypeScript-first; content structure is defined in code, so it lives in Git', why: 'Correct. Config-as-code means schema changes are versioned and reviewed like any other code.' },
        { text: 'It is a hosted-only SaaS product, where you configure every content type by clicking in a dashboard', why: 'Payload is self-hostable and configured in code.' },
        { text: 'It only supports MongoDB', why: 'It supports MongoDB, Postgres and SQLite through database adapters.' },
        { text: 'It cannot run inside a Next.js app', why: 'Payload 3 is designed to install directly into a Next.js app.' },
      ],
      answer: 0,
      explanation:
        'Running Payload inside Next.js means the admin panel, API and website share one codebase and one deployment. Payload also generates TypeScript types from your config, so content is type-safe in your components, and offers a Local API (direct function calls on the server), plus REST and GraphQL.',
      docs: { title: 'Payload docs: What is Payload?', url: 'https://payloadcms.com/docs/getting-started/what-is-payload' },
    },
    {
      id: 'cms-payload-2',
      prompt: 'What is the benefit of Payload\'s Local API in a Next.js Server Component?',
      snippet: {
        lang: 'tsx',
        code: `const payload = await getPayload({ config });
const { docs } = await payload.find({ collection: 'posts', limit: 10 });`,
      },
      options: [
        { text: 'It queries the database directly on the server, with no HTTP round trip, and is fully typed', why: 'Correct. It is a function call, not a network request.' },
        { text: 'It runs the query in the browser, so the server does less work for every page request', why: 'This code runs on the server. The browser never talks to the database.' },
        { text: 'It caches all of the content in localStorage, so pages load without a network request', why: 'The Local API has nothing to do with browser storage.' },
        { text: 'It is only for writing data, never for reading it, so pages still need the REST API', why: 'It supports reads (`find`, `findByID`) and writes (`create`, `update`, `delete`).' },
      ],
      answer: 0,
      explanation:
        'Because the fetch happens in a Server Component, there is no client-side API call, the page can be statically generated, and it can be revalidated when an editor publishes (an `afterChange` hook can call `revalidatePath`). Note: the Local API skips access control by default, so be deliberate about what you expose.',
      docs: { title: 'Payload docs: Local API', url: 'https://payloadcms.com/docs/local-api/overview' },
    },
    {
      id: 'cms-concepts-1',
      prompt: 'In Payload, what is the difference between a Collection and a Global?',
      options: [
        { text: 'Collections are repeatable content types (posts, products); Globals are one-off documents (site settings)', why: 'Correct. You have many posts, but only one footer.' },
        { text: 'Collections are public to all visitors, while Globals are private and only visible to admins', why: 'Visibility is controlled by access control, not by the type.' },
        { text: 'Globals are shared across multiple websites, while Collections belong to a single website', why: '"Global" means a single document, not cross-site sharing.' },
        { text: 'There is no real difference; they are two names for the same kind of content type', why: 'They model different shapes of content: many documents vs exactly one.' },
      ],
      answer: 0,
      explanation:
        'Other core concepts: Fields (text, rich text, number, select, relationship, upload, array, blocks...), Blocks (reusable sections editors can stack, used for page builders), Access control (functions deciding who can read, create, update or delete), Hooks (code before/after operations), and Drafts/Versions/Live preview.',
      docs: { title: 'Payload docs: Concepts', url: 'https://payloadcms.com/docs/getting-started/concepts' },
    },
    {
      id: 'cms-blocks-1',
      prompt: 'Marketing wants to build landing pages from reusable sections (hero, text, gallery, call-to-action) in any order. What Payload feature fits?',
      options: [
        { text: 'A `blocks` field, where each block type has its own fields and maps to a React component', why: 'Correct. This is the classic page-builder pattern.' },
        { text: 'A separate Collection for every landing page, with fields for each of its sections', why: 'Pages should share one Collection; the flexible part is the layout field.' },
        { text: 'A single rich text field, with HTML for each section pasted in by the editors', why: 'Pasted HTML breaks design consistency, accessibility and safety.' },
        { text: 'A Global for each section type, which every landing page then reads from', why: 'Globals are single documents; they cannot be stacked per page.' },
      ],
      answer: 0,
      explanation:
        'On the front end you map each block\'s `blockType` to a component: `{ hero: Hero, cta: CallToAction }`. Editors get flexibility within guardrails, and designers keep consistency because each block is a designed component.',
      example: {
        lang: 'tsx',
        code: `const blockComponents = { hero: Hero, text: TextSection, cta: CallToAction };

{page.layout?.map((block) => {
  const Block = blockComponents[block.blockType];
  return Block ? <Block key={block.id} {...block} /> : null;
})}`,
      },
      docs: { title: 'Payload docs: Blocks field', url: 'https://payloadcms.com/docs/fields/blocks' },
    },
    {
      id: 'cms-modeling-1',
      prompt: 'Which is the best content-modeling decision?',
      options: [
        { text: 'A `Testimonial` type with `quote`, `author` and `photo` fields', why: 'Correct. It models meaning, so it can be displayed differently anywhere.' },
        { text: 'A `BlueBox` type with `text` and `color` fields for each box', why: 'This models appearance. When the design changes, the content model becomes wrong.' },
        { text: 'One giant rich text field that holds the content of the whole page', why: 'Unstructured content cannot be reused, queried or restyled reliably.' },
        { text: 'Hard-coded testimonials written directly in the React components', why: 'Then editors cannot change them without a developer and a deploy.' },
      ],
      answer: 0,
      explanation:
        'Content-modeling tips: model by meaning, not appearance; think about relationships (an author has many posts; posts have many tags); use fixed fields for predictable content and blocks where editors need layout flexibility; keep the admin editor-friendly (labels, descriptions, validation, defaults); and plan SEO fields and media from the start.',
      docs: { title: 'Payload docs: Fields overview', url: 'https://payloadcms.com/docs/fields/overview' },
    },
    {
      id: 'cms-relations-1',
      prompt: 'Posts can have many tags, and each tag can belong to many posts. What kind of relationship is that?',
      options: [
        { text: 'Many-to-many', why: 'Correct. In Payload, a `relationship` field with `hasMany: true` pointing at a `tags` collection.' },
        { text: 'One-to-one', why: 'One-to-one would mean each post has exactly one tag and each tag one post.' },
        { text: 'One-to-many', why: 'An author with many posts is one-to-many. Here both sides have many.' },
        { text: 'It is not a relationship; store tags as a comma-separated string', why: 'Strings cannot be renamed centrally or queried reliably, and typos create duplicate tags.' },
      ],
      answer: 0,
      explanation:
        'Using a separate `tags` collection means you can rename a tag in one place, build a page per tag, and query "all posts with tag X". Relationship fields can be populated to a chosen depth when querying.',
      docs: { title: 'Payload docs: Relationship field', url: 'https://payloadcms.com/docs/fields/relationship' },
    },
    {
      id: 'cms-access-1',
      prompt: 'What does `access: { read: () => true }` on a Payload collection mean?',
      options: [
        { text: 'Anyone, including anonymous visitors, can read documents in that collection', why: 'Correct. Access control functions return true/false (or a query filter).' },
        { text: 'Only admins can read it, because the function runs for logged-in users only', why: 'That would check `req.user` and its role.' },
        { text: 'Reading is disabled for everyone, and documents can only be created or updated', why: 'Returning `true` grants access.' },
        { text: 'It makes every field in the collection required whenever a document is read', why: 'Field requirements are set per field with `required: true`.' },
      ],
      answer: 0,
      explanation:
        'Access functions receive the request (including `req.user`) and decide per operation: read, create, update, delete. They can also return a query constraint, for example "users can only update their own documents" or "public can only read published posts".',
      example: {
        lang: 'ts',
        code: `access: {
  read: ({ req }) => req.user ? true : { _status: { equals: 'published' } },
  update: ({ req }) => req.user?.role === 'editor',
}`,
      },
      docs: { title: 'Payload docs: Access control', url: 'https://payloadcms.com/docs/access-control/overview' },
    },
    {
      id: 'cms-revalidate-1',
      prompt: 'An editor publishes a post in Payload, but the statically generated Next.js page still shows the old content. What is the standard fix?',
      options: [
        { text: 'A Payload `afterChange` hook that calls `revalidatePath` (or `revalidateTag`) for the affected pages', why: 'Correct. On-demand revalidation updates only what changed, right when it changes.' },
        { text: 'Switch every page to client-side rendering, so the browser always fetches the newest content', why: 'You lose the speed and SEO benefits of static pages.' },
        { text: 'Ask the editors to redeploy the whole site from the hosting dashboard after each edit', why: 'Slow, error-prone and not their job.' },
        { text: 'Disable all caching in Next.js, so that every request reads straight from the database', why: 'That makes every request slower to solve a problem that targeted revalidation fixes.' },
      ],
      answer: 0,
      explanation:
        'This is the "fast and fresh" pattern: pages are static or cached for speed, and publishing triggers revalidation of exactly the affected routes. With a separately hosted CMS, the same idea is implemented with a webhook that calls a revalidation route handler.',
      docs: { title: 'Payload docs: Collection hooks', url: 'https://payloadcms.com/docs/hooks/collections' },
    },
  ],
};
