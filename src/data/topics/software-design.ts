import type { Topic } from '../types';

export const softwareDesign: Topic = {
  slug: 'software-design',
  title: 'Software design and architecture',
  blurb:
    'Design principles (separation of concerns, coupling and cohesion, SOLID, DRY, YAGNI), common design patterns, and architecture basics: layers, MVC, monoliths vs microservices, scaling and queues.',
  questions: [
    // --- Principles ------------------------------------------------------------------
    {
      id: 'sd-soc-1',
      prompt: 'What does "separation of concerns" mean?',
      options: [
        { text: 'Splitting a program into parts that each handle one distinct job, like UI, business rules and data access', why: 'Correct. Each part can then be understood, changed and tested without touching the others.' },
        { text: 'Putting each feature in its own repository, so that separate teams never touch each other\'s code', why: 'Repositories are about how code is stored and shared. Separation of concerns is about how responsibilities are divided, even inside one file.' },
        { text: 'Making sure only one developer works on each part of the codebase, so changes never conflict', why: 'That is a team process. The principle is about code design: each module has one clear concern.' },
        { text: 'Running the front end and the back end on separate servers, so a crash in one cannot affect the other', why: 'Separate deployment can be one result, but the principle applies at every level, down to single functions and components.' },
      ],
      answer: 0,
      explanation:
        'A concern is one area of responsibility: rendering, validation, talking to the database, formatting dates. When concerns are mixed, a change to one (say, switching databases) ripples through code that should not care. In React this looks like keeping data fetching in hooks or server code, business rules in plain functions, and components focused on rendering.',
      sayIt: 'Each part of the code should have one job, so I can change how data is stored without touching how it is displayed.',
      docs: { title: 'Wikipedia: Separation of concerns', url: 'https://en.wikipedia.org/wiki/Separation_of_concerns' },
    },
    {
      id: 'sd-coupling-1',
      prompt: 'What do "low coupling" and "high cohesion" mean?',
      options: [
        { text: 'Modules depend on each other as little as possible, and the code inside each module belongs together', why: 'Correct. Low coupling limits how far a change spreads; high cohesion keeps related logic in one place.' },
        { text: 'Modules share as much code and state as possible, so that every module can reuse what others have', why: 'That is high coupling: a change in shared state can break many modules at once.' },
        { text: 'Each module is kept as small as possible, ideally one function per file, so that files stay short', why: 'Size is not the point. A cohesive module can be large if everything in it serves one purpose.' },
        { text: 'Low coupling means few lines of code, and high cohesion means many comments explaining each line', why: 'Neither is about line or comment counts. They describe the dependencies between modules and the relatedness within them.' },
      ],
      answer: 0,
      explanation:
        'Coupling is how much one module depends on the internals of another. Cohesion is how closely the things inside one module relate. Low coupling means you can change or replace a module without a chain reaction; high cohesion means related logic lives together, so you know where to look. A `utils.ts` with date, auth and pricing helpers has low cohesion; a component that reaches into another component\'s internal state is tightly coupled to it.',
      docs: { title: 'Wikipedia: Coupling', url: 'https://en.wikipedia.org/wiki/Coupling_(computer_programming)' },
    },
    {
      id: 'sd-srp-1',
      prompt: 'What does the Single Responsibility Principle (the S in SOLID) say?',
      options: [
        { text: 'A module should have one reason to change, meaning it serves one job or one group of users', why: 'Correct. A class that formats reports and also runs database queries changes for two different reasons.' },
        { text: 'A module should contain exactly one function, so every piece of code can be tested on its own', why: 'One responsibility can need several functions. Splitting everything into single-function files is not what the principle asks.' },
        { text: 'Only one developer should be responsible for each module, so someone always owns its bugs', why: 'Code ownership is a team practice. SRP is about how code is divided by responsibility.' },
        { text: 'Every function should do one thing only, and must never call another function to do its work', why: 'Functions calling other functions is normal composition. The principle is about reasons to change, not about banning calls.' },
      ],
      answer: 0,
      explanation:
        'A practical test: if you describe the module with "and" ("it validates the form and sends the email and logs analytics"), it probably has several responsibilities. In React, a component that fetches data, transforms it and renders a complex UI is often easier to maintain when split into a hook, a pure function and a presentational component.',
      docs: { title: 'Robert C. Martin: The Single Responsibility Principle', url: 'https://blog.cleancoder.com/uncle-bob/2014/05/08/SingleReponsibilityPrinciple.html' },
    },
    {
      id: 'sd-ocp-1',
      prompt: 'What does the open/closed principle (the O in SOLID) mean?',
      options: [
        { text: 'Code should be open to extension but closed to modification: add behaviour without editing what works', why: 'Correct. New cases plug in (a new handler, a new strategy) instead of growing an `if`/`switch` in tested code.' },
        { text: 'Code should be open source and free for anyone to use, but closed to outside pull requests', why: 'That is about licensing and contribution policy, not code design.' },
        { text: 'Classes should keep their fields open (public) for reading, but closed (private) for writing', why: 'That describes access control, which is part of encapsulation. The open/closed principle is about extending behaviour.' },
        { text: 'A file should be opened, edited and closed by one person at a time, to avoid merge conflicts', why: 'That is a team workflow rule, and not one that version control needs.' },
      ],
      answer: 0,
      explanation:
        'Instead of adding another `if (type === ...)` branch to a function every time a new case appears, you let new cases plug in: a map of handlers, a strategy object, a component that accepts `children` or a render prop. Existing, tested code stays untouched. Apply it where change actually happens; designing every module for extension up front is over-engineering.',
      example: {
        lang: 'ts',
        code: `// Adding a new format means adding an entry, not editing format()
const formatters: Record<string, (n: number) => string> = {
  currency: (n) => '$' + n.toFixed(2),
  percent: (n) => Math.round(n * 100) + '%',
};
const format = (kind: string, n: number) => formatters[kind](n);`,
      },
      docs: { title: 'Wikipedia: Open/closed principle', url: 'https://en.wikipedia.org/wiki/Open%E2%80%93closed_principle' },
    },
    {
      id: 'sd-lsp-1',
      prompt: 'What does the Liskov substitution principle (the L in SOLID) say?',
      options: [
        { text: 'Anywhere a base type is expected, a subtype must work too, without surprising the code using it', why: 'Correct. A subtype has to keep the promises of the type it stands in for.' },
        { text: 'A subclass should override and hide every method of its parent, so the parent is never used directly', why: 'Overriding everything is not the rule. What matters is that the subtype still honours the parent\'s contract.' },
        { text: 'Variables should be substituted with constants wherever possible, so values never change by surprise', why: 'That is about immutability, which is unrelated to substituting one type for another.' },
        { text: 'Two modules can be swapped freely as long as their file names and folder structure are the same', why: 'Names and folders do not matter. Behaviour does: the replacement has to do what callers expect.' },
      ],
      answer: 0,
      explanation:
        'The classic broken example is a `Square` that extends `Rectangle`: setting the width of a square also changes its height, which breaks code that expects a rectangle to resize each side independently. In TypeScript it shows up with interfaces: any object that implements a `Storage` interface should honour the full contract, not throw "not supported" for some of its methods.',
      docs: { title: 'Wikipedia: Liskov substitution principle', url: 'https://en.wikipedia.org/wiki/Liskov_substitution_principle' },
    },
    {
      id: 'sd-di-1',
      prompt: 'What is dependency injection, and why does it make code easier to test?',
      options: [
        { text: 'Passing a module the things it depends on instead of creating them inside, so tests can pass in fakes', why: 'Correct. A test hands in a fake database or API client instead of hitting the real one.' },
        { text: 'Installing every package the project needs with npm, so all its dependencies are always available', why: 'That is dependency management. Dependency injection is about how code receives the objects it works with.' },
        { text: 'Injecting extra code into a third-party library at runtime, so you can change how it works inside', why: 'That is monkey-patching, which is fragile and makes behaviour hard to follow.' },
        { text: 'Bundling all dependencies into one file, so tests run faster because nothing has to be imported', why: 'Bundling is a build step. It does not change how code gets its collaborators.' },
      ],
      answer: 0,
      explanation:
        'If a function creates its own database client or calls `fetch` directly, a test has to hit the real thing or mock modules globally. If the dependency is a parameter (or a constructor argument, or a React context value), the test simply passes a fake. This is also the idea behind the dependency inversion principle, the D in SOLID: high-level code depends on an interface, not on a concrete implementation.',
      example: {
        lang: 'ts',
        code: `// Hard to test: creates its own dependency
function getUser(id: string) {
  return new Database().users.find(id);
}

// Easy to test: the dependency is passed in
function makeUserService(db: { findUser(id: string): Promise<User> }) {
  return { getUser: (id: string) => db.findUser(id) };
}
const service = makeUserService({ findUser: async () => fakeUser }); // in a test`,
      },
      sayIt: 'I pass dependencies in instead of creating them inside, so I can swap the real database for a fake in tests.',
      docs: { title: 'Martin Fowler: Dependency injection', url: 'https://martinfowler.com/articles/injection.html' },
    },
    {
      id: 'sd-dry-1',
      prompt: 'What is DRY, and what is the common mistake when applying it?',
      options: [
        { text: '"Don\'t repeat yourself": keep each fact in one place, but do not merge code that only looks alike', why: 'Correct. Two snippets can look the same today and change for different reasons tomorrow; forcing them into one abstraction ties them together.' },
        { text: '"Don\'t repeat yourself": every line that appears twice must move into a shared helper right away', why: 'That leads to the wrong abstraction: helpers that grow flags and parameters to handle cases that were never really the same.' },
        { text: '"Do repeat yourself": copying code is always safer than sharing it, because shared code can break', why: 'Duplicating real business rules means a bug gets fixed in one copy but not in the others.' },
        { text: '"Delete redundant YAML": remove duplicate keys from config files so that the build stays fast', why: 'That acronym is made up. DRY stands for "Don\'t repeat yourself".' },
      ],
      answer: 0,
      explanation:
        'DRY is about knowledge, not text: a tax rate, a validation rule or a permission check should have one source of truth. A common rule of thumb is the "rule of three": tolerate duplication until the third occurrence, when the real shared shape is clear. Sandi Metz put it as "duplication is far cheaper than the wrong abstraction".',
      docs: { title: 'Sandi Metz: The wrong abstraction', url: 'https://sandimetz.com/blog/2016/1/20/the-wrong-abstraction' },
    },
    {
      id: 'sd-yagni-1',
      prompt: 'What do YAGNI and KISS encourage?',
      options: [
        { text: 'Build only what is needed now, in the simplest way that works, instead of guessing at future needs', why: 'Correct. "You aren\'t gonna need it" and "Keep it simple" both push against speculative complexity.' },
        { text: 'Build every feature to be configurable from day one, so that it never has to be changed later', why: 'That is speculative generality: it costs effort now, and the guess about the future is often wrong.' },
        { text: 'Keep all of the code in one file, so the project stays simple for new people to find their way in', why: 'Simplicity is about design, not file count. One huge file is not simple to work in.' },
        { text: 'Skip tests and code review, so that features reach users sooner and each release stays simple', why: 'Removing safety nets does not make a system simpler; it makes every change riskier.' },
      ],
      answer: 0,
      explanation:
        'Every abstraction, option and layer has a cost: more code to read, test and keep working. Features added "just in case" are often wrong when the need finally arrives. This is not an excuse for sloppy code; it means solving today\'s problem cleanly and keeping the code easy to change when tomorrow\'s problem shows up.',
      docs: { title: 'Martin Fowler: YAGNI', url: 'https://martinfowler.com/bliki/Yagni.html' },
    },
    {
      id: 'sd-encapsulation-1',
      prompt: 'What is encapsulation?',
      options: [
        { text: 'Hiding a module\'s internal details behind a small public interface, so other code cannot rely on them', why: 'Correct. You can then change the internals freely, as long as the public interface stays the same.' },
        { text: 'Wrapping every value in an object, so that primitive types like strings and numbers are never used', why: 'Wrapping values in objects does not hide anything by itself. Encapsulation is about what a module exposes.' },
        { text: 'Putting all of the code for an app inside one big class, so that it is kept together in one capsule', why: 'One big class exposes everything to everything inside it. That is the opposite of clear boundaries.' },
        { text: 'Encrypting the source code before shipping it, so users cannot read how the app works inside', why: 'That is obfuscation. Encapsulation is a design idea about boundaries in the code.' },
      ],
      answer: 0,
      explanation:
        'In JavaScript you get encapsulation with modules (only export what others need), closures, and `#private` class fields. In React, a custom hook encapsulates state and effects behind the values it returns, and a component encapsulates its markup behind its props.',
      docs: { title: 'Wikipedia: Encapsulation', url: 'https://en.wikipedia.org/wiki/Encapsulation_(computer_programming)' },
    },

    // --- Design patterns -------------------------------------------------------------
    {
      id: 'sd-observer-1',
      prompt: 'What is the observer (publish/subscribe) pattern?',
      options: [
        { text: 'Objects subscribe to a subject and get notified when it changes, without it knowing their details', why: 'Correct. The subject only keeps a list of listeners to call; it does not depend on what they do.' },
        { text: 'One object polls another object every second, to check whether anything about it has changed', why: 'Polling is the opposite approach. Observers are notified (pushed to) when a change happens.' },
        { text: 'A monitoring service that watches production servers and pages the on-call engineer on errors', why: 'That is observability tooling, not a pattern for structuring code.' },
        { text: 'A class that can only ever have one instance, which every other part of the app then observes', why: 'That describes a singleton.' },
      ],
      answer: 0,
      explanation:
        'You use it all the time: `addEventListener`, Node\'s `EventEmitter`, store subscriptions in Redux or Zustand, and React\'s `useSyncExternalStore`. It decouples the thing that changes from the things that react to it. The main pitfall is forgetting to unsubscribe, which leaks memory and runs handlers for components that are gone. That is why React effects return a cleanup function.',
      docs: { title: 'Refactoring.Guru: Observer', url: 'https://refactoring.guru/design-patterns/observer' },
    },
    {
      id: 'sd-strategy-1',
      prompt: 'What is the strategy pattern?',
      options: [
        { text: 'Choosing one of several interchangeable algorithms at runtime by passing it in, instead of branching', why: 'Correct. Each strategy has the same shape, so the caller can swap them without changing its own code.' },
        { text: 'A long-term plan written by the team that decides which features the product will build next', why: 'That is product strategy, not a code design pattern.' },
        { text: 'A way to make a class create its own objects, so that callers never use the `new` keyword directly', why: 'That describes the factory pattern.' },
        { text: 'Running every available algorithm at the same time, and keeping whichever one finishes first', why: 'That is closer to `Promise.race`. The strategy pattern picks one algorithm to run.' },
      ],
      answer: 0,
      explanation:
        'Examples: passing a compare function to `array.sort`, choosing a payment provider that implements the same `charge()` interface, or giving a component a `renderItem` prop. Adding a new strategy means adding a new function or object, not editing a growing `switch`, which is the open/closed principle in practice.',
      example: {
        lang: 'ts',
        code: `type ShippingStrategy = (weightKg: number) => number;
const standard: ShippingStrategy = (w) => 5 + w;
const express: ShippingStrategy = (w) => 15 + w * 2;

function shippingCost(weightKg: number, strategy: ShippingStrategy) {
  return strategy(weightKg);
}`,
      },
      docs: { title: 'Refactoring.Guru: Strategy', url: 'https://refactoring.guru/design-patterns/strategy' },
    },
    {
      id: 'sd-adapter-1',
      prompt: 'Your app calls a third-party analytics SDK directly in 40 components, and now you must switch vendors. Which pattern would have made this easy?',
      options: [
        { text: 'An adapter: one module of your own that wraps the SDK, so only that module knows the vendor\'s API', why: 'Correct. The rest of the app calls your own `track()` function, so switching vendors touches one file.' },
        { text: 'A singleton: create exactly one instance of the SDK, so the vendor can be swapped in one place', why: 'One instance still means 40 components call the vendor\'s own methods, so its API is still spread everywhere.' },
        { text: 'Inheritance: make every component extend a base class that imports the SDK for all its children', why: 'React components do not share code through class inheritance, and it would tie every component to that base class.' },
        { text: 'No pattern helps; switching vendors always means rewriting every place that calls the SDK', why: 'An adapter exists for exactly this: it keeps vendor-specific calls in one place.' },
      ],
      answer: 0,
      explanation:
        'An adapter converts one interface into the one your code expects. Wrapping third-party code (analytics, payments, feature flags, date libraries) in a thin module of your own means the rest of the app calls `track(\'signup\')`, and switching vendors or faking it in tests touches one file. It also hides vendor quirks behind names that fit your domain.',
      docs: { title: 'Refactoring.Guru: Adapter', url: 'https://refactoring.guru/design-patterns/adapter' },
    },
    {
      id: 'sd-singleton-1',
      prompt: 'What is a singleton, and what is the usual criticism of it?',
      options: [
        { text: 'A class with one shared instance; it acts like global state, which hides dependencies and hurts tests', why: 'Correct. Code can reach it from anywhere, so a function\'s signature no longer shows what it depends on.' },
        { text: 'A component that renders a single element; it makes the DOM too shallow for screen readers to use', why: 'That is not what a singleton is, and the number of elements a component renders does not affect screen readers this way.' },
        { text: 'A function that takes only one argument; it is harder to extend when it later needs more inputs', why: 'The number of arguments is called arity. A singleton is about having one instance of something.' },
        { text: 'A database with only one table; it cannot scale once the app has more than a few thousand users', why: 'That is not what a singleton is. Table count also has little to do with how far a database scales.' },
      ],
      answer: 0,
      explanation:
        'Singletons are sometimes right (one connection pool, one logger), and ES modules make them easy: a module is evaluated once, so an exported object is effectively a singleton. The problem is code reaching for it from everywhere: tests share state between runs, and you cannot see what a function depends on. On a server, a module-level singleton that holds per-user data can even leak data between requests.',
      docs: { title: 'Refactoring.Guru: Singleton', url: 'https://refactoring.guru/design-patterns/singleton' },
    },

    // --- Architecture ----------------------------------------------------------------
    {
      id: 'sd-layers-1',
      prompt: 'What is a layered architecture?',
      options: [
        { text: 'Code split into layers like presentation, business logic and data access, each using the one below', why: 'Correct. Business rules then do not depend on HTTP details or on which database you use.' },
        { text: 'An app split by visual layer, such as background, content and modals, each with its own z-index', why: 'That is CSS stacking order, not software architecture.' },
        { text: 'A design where every feature is stacked in one file, newest code on top, so history is easy to follow', why: 'That is not an architecture. Version control already records history.' },
        { text: 'A network setup where every request passes through several firewalls before it reaches the server', why: 'That is network defence in depth, not a way of structuring application code.' },
      ],
      answer: 0,
      explanation:
        'A typical web back end has a presentation layer (route handlers, controllers, Server Actions), a business or service layer (rules such as "an order needs stock"), and a data access layer (queries, ORM). Each layer can be tested and changed on its own. A Next.js data access layer that does the auth checks and queries in one place is a small version of this idea.',
      docs: { title: 'Martin Fowler: Presentation, domain, data layering', url: 'https://martinfowler.com/bliki/PresentationDomainDataLayering.html' },
    },
    {
      id: 'sd-mvc-1',
      prompt: 'In the Model-View-Controller (MVC) pattern, what does each part do?',
      options: [
        { text: 'Model: data and rules. View: what the user sees. Controller: handles input and connects the two', why: 'Correct. Separating them lets the data and the presentation change independently.' },
        { text: 'Model: the CSS styles. View: the HTML templates. Controller: the JavaScript that animates them', why: 'MVC is not a split by file type. The model holds data and rules, not styling.' },
        { text: 'Model: the database server. View: the web browser. Controller: the network between the two', why: 'MVC describes how application code is organised, not the physical machines and network.' },
        { text: 'Model: a mock-up from the designer. View: a review meeting. Controller: the project manager', why: 'Those are parts of a team process. MVC is a software design pattern.' },
      ],
      answer: 0,
      explanation:
        'Server frameworks like Rails, Laravel and ASP.NET MVC follow MVC closely. React is mostly the View; the "model" lives in state, server data or a store, and event handlers play the controller role. Knowing MVC helps you recognise the same separation in newer patterns.',
      docs: { title: 'MDN: MVC', url: 'https://developer.mozilla.org/en-US/docs/Glossary/MVC' },
    },
    {
      id: 'sd-monolith-1',
      prompt: 'What is the main trade-off between a monolith and microservices?',
      options: [
        { text: 'A monolith is simpler to build and run; microservices deploy and scale apart but add network complexity', why: 'Correct. Independent services bring distributed-system problems: network failures, API versioning and data consistency.' },
        { text: 'Microservices are always faster, because each service is written in its own language and runtime', why: 'Calls over the network are slower than calls inside one process. Speed is not the main benefit.' },
        { text: 'A monolith cannot be split into modules, so all of its code has to live together in a single file', why: 'A modular monolith has clear internal boundaries. It is deployed as one unit, not written as one file.' },
        { text: 'Microservices remove the need for a database, because the services pass all their data to each other', why: 'Each service usually owns its own database. Passing all data between services would be fragile and slow.' },
      ],
      answer: 0,
      explanation:
        'Microservices solve organisational and scaling problems: many teams shipping independently, or parts of a system with very different load. They cost distributed-system problems: network failures, versioned APIs between services, consistency across databases, and much more infrastructure. Most teams are well served by a well-structured (modular) monolith, splitting out a service only when a clear need appears.',
      sayIt: 'I would start with a modular monolith and split out a service only when a team or scaling need justifies the extra complexity.',
      docs: { title: 'Martin Fowler: Monolith first', url: 'https://martinfowler.com/bliki/MonolithFirst.html' },
    },
    {
      id: 'sd-scaling-1',
      prompt: 'What is the difference between vertical and horizontal scaling, and why do stateless servers matter?',
      options: [
        { text: 'Vertical: one bigger machine. Horizontal: more machines, which works best when servers keep no local state', why: 'Correct. If any instance can serve any request, a load balancer can spread traffic across as many as you need.' },
        { text: 'Vertical: more machines stacked in one rack. Horizontal: machines spread across different countries', why: 'Location is a separate concern (latency, regions). Vertical scaling means making a single machine bigger.' },
        { text: 'Vertical: more database tables. Horizontal: more columns per table, which makes queries much faster', why: 'Those are schema changes, not scaling strategies.' },
        { text: 'They are the same thing; stateless servers only matter for apps that have no logged-in users at all', why: 'Stateless servers matter most for logged-in apps: session data has to live in a shared store or a token, not in one server\'s memory.' },
      ],
      answer: 0,
      explanation:
        'Vertical scaling (more CPU, more RAM) is simple but hits a ceiling and keeps a single point of failure. Horizontal scaling spreads load across many instances behind a load balancer. That only works if any instance can handle any request, so sessions, uploads and caches live in shared services (a database, Redis, object storage) instead of one server\'s memory or disk. Serverless platforms take horizontal scaling to the extreme.',
      docs: { title: 'The Twelve-Factor App: Processes', url: 'https://12factor.net/processes' },
    },
    {
      id: 'sd-queue-1',
      prompt: 'Sending a welcome email makes the signup request slow, and sometimes the email provider fails. What architectural change helps?',
      options: [
        { text: 'Put a "send email" job on a message queue, so a background worker sends it and retries on failure', why: 'Correct. Signup returns quickly, and a failed send is retried without failing the signup.' },
        { text: 'Send the email from the browser with JavaScript, so that the server no longer has to do that work', why: 'That would expose email credentials to every visitor, and it fails whenever the user closes the tab.' },
        { text: 'Raise the request timeout, so a slow email send always has enough time to finish before it fails', why: 'The user still waits for the email, and a provider failure still fails the signup.' },
        { text: 'Cache the welcome email on a CDN, so the same message can be served to every new user much faster', why: 'A CDN caches responses for browsers to download. It does not send emails.' },
      ],
      answer: 0,
      explanation:
        'Queue-based (event-driven) designs move slow or unreliable work out of the request: the request records "user signed up" and returns quickly, and workers handle emails, image processing or webhooks with retries. The trade-offs are eventual consistency (the email arrives a few seconds later) and the need to make jobs idempotent, because a retried job may run twice.',
      docs: { title: 'Martin Fowler: What do you mean by "event-driven"?', url: 'https://martinfowler.com/articles/201701-event-driven.html' },
    },
    {
      id: 'sd-tech-debt-1',
      prompt: 'What is technical debt?',
      options: [
        { text: 'The future cost of shortcuts taken now, paid later as slower changes and more bugs until it is fixed', why: 'Correct. Every later change that takes longer because of the shortcut is the "interest".' },
        { text: 'The money a company still owes for its software licenses, cloud servers and other developer tools', why: 'The term is a metaphor. It is about the state of the code, not about unpaid bills.' },
        { text: 'The number of open bug reports, which has to reach zero before a team may ship any new features', why: 'Bugs can be a symptom of debt, but debt is about design and code shortcuts. No such zero-bug rule exists.' },
        { text: 'Any code written in an older language version, which always has to be rewritten from scratch', why: 'Old code is not debt if it works and is easy to change. Full rewrites are risky and rarely the answer.' },
      ],
      answer: 0,
      explanation:
        'Like financial debt, it can be a sensible choice (ship a deadline-critical feature quickly) as long as you know you are taking it on and pay it down. Good practice: make debt visible (tickets, TODOs with context), refactor in small steps alongside feature work, and fix the parts of the code you change most often first.',
      docs: { title: 'Martin Fowler: Technical debt', url: 'https://martinfowler.com/bliki/TechnicalDebt.html' },
    },
  ],
};
