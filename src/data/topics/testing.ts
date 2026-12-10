import type { Topic } from '../types';

export const testing: Topic = {
  slug: 'testing',
  title: 'Testing',
  blurb:
    'Unit vs integration vs end-to-end tests, what is worth testing, coverage, mocking, flaky tests, React Testing Library, Playwright and test-driven development.',
  questions: [
    // --- Kinds of tests ---------------------------------------------------------------
    {
      id: 'test-types-1',
      prompt: 'What is the difference between unit, integration and end-to-end tests?',
      options: [
        { text: 'Unit tests check one small piece alone, integration tests check pieces working together, and end-to-end tests drive the whole app like a user', why: 'Correct. The scope grows from one function, to several parts, to the full running system.' },
        { text: 'Unit tests are written by developers, integration tests by QA engineers, and end-to-end tests by the product owners of a team', why: 'The kinds differ by scope, not by who writes them. Developers commonly write all three.' },
        { text: 'Unit tests run in the browser, integration tests run on the server, and end-to-end tests run only in production after release', why: 'Where a test runs does not define its kind, and end-to-end tests usually run before release, against a test or preview environment.' },
        { text: 'They are three names for the same thing, and teams simply pick whichever name they prefer for their automated tests', why: 'They test different scopes and catch different kinds of bugs.' },
      ],
      answer: 0,
      explanation:
        'A **unit** test calls one function or component with everything else replaced or absent: fast and precise, but it cannot tell you the parts fit together. An **integration** test runs several real parts together, such as a component with its hooks and a mocked network, or an API route with a real test database. An **end-to-end** (E2E) test starts the real app and uses a real browser (Playwright, Cypress) to click through a flow. The wider the scope, the more confidence each test gives, and the slower and more brittle it is.',
      sayIt: 'Unit tests check one piece alone, integration tests check pieces together, and end-to-end tests drive the whole running app like a user.',
      docs: { title: 'Martin Fowler: The practical test pyramid', url: 'https://martinfowler.com/articles/practical-test-pyramid.html' },
    },
    {
      id: 'test-pyramid-1',
      prompt: 'Why do most teams write far fewer end-to-end tests than unit and integration tests?',
      options: [
        { text: 'End-to-end tests are slow and more likely to be flaky, so they are kept for the critical user flows only', why: 'Correct. Cover the main journeys end to end, and the many details with faster tests.' },
        { text: 'End-to-end tests cannot find real bugs, because they never run the code that the users of the app actually use', why: 'They run the most real code of all, which is exactly why they are valuable for key flows.' },
        { text: 'End-to-end tests are only allowed in production, so there are few chances to run them during development', why: 'E2E tests usually run locally and in CI against a test or preview environment.' },
        { text: 'Test runners limit how many end-to-end tests a single project may contain before they refuse to run any more', why: 'There is no such limit. The trade-off is speed and maintenance cost.' },
      ],
      answer: 0,
      explanation:
        'The classic **test pyramid** has many unit tests at the bottom, fewer integration tests, and a handful of E2E tests at the top. In front-end work, the **testing trophy** idea puts the most weight on integration tests (render a component tree, interact like a user), because they give a lot of confidence while staying fast. Either way, E2E tests are reserved for the journeys that must never break: sign up, log in, checkout.',
      sayIt: 'End-to-end tests are slow and brittle, so you keep them for critical flows and cover details with faster unit and integration tests.',
      docs: { title: 'Kent C. Dodds: The testing trophy', url: 'https://kentcdodds.com/blog/the-testing-trophy-and-testing-classifications' },
    },
    {
      id: 'testing-2',
      prompt: 'Which kind of test is the best fit for "a user can fill in the contact form and see a confirmation"?',
      options: [
        { text: 'An end-to-end test with Playwright or Cypress', why: 'Correct. It exercises the real browser, routing, network and back end together.' },
        { text: 'A unit test of the `validateEmail` function', why: 'Useful, but it only covers one piece, not the whole flow.' },
        { text: 'A TypeScript type check', why: 'Types catch type errors, not broken user flows.' },
        { text: 'A visual snapshot of the homepage', why: 'Unrelated to whether the form works.' },
      ],
      answer: 0,
      explanation:
        'Only an end-to-end test proves the pieces work together for real: the form renders, the request reaches the server, the server stores or sends the message, and the confirmation appears. Pair it with fast unit tests for the details, such as every validation rule, so the slow end-to-end test only has to cover the main path.',
      docs: { title: 'Playwright docs: Getting started', url: 'https://playwright.dev/docs/intro' },
    },
    {
      id: 'test-what-1',
      prompt: 'With limited time, which tests are usually worth writing first?',
      options: [
        { text: 'Tests for important behavior and tricky logic: money, permissions, key user flows, and bugs that happened before', why: 'Correct. Test where a bug would hurt most or is most likely.' },
        { text: 'Tests for every getter, setter and simple wrapper, because those are the fastest tests to write and to keep passing', why: 'Trivial code rarely breaks, and those tests mostly repeat the implementation.' },
        { text: 'Tests that check the private state and internal helper calls of each component, so every detail is pinned down', why: 'Those tests break on every refactor even when behavior is unchanged, which makes people stop trusting them.' },
        { text: 'Whatever tests raise the coverage number the most, since coverage is the best measure of how well code is tested', why: 'Coverage shows what ran, not whether the important behavior is checked.' },
      ],
      answer: 0,
      explanation:
        'Good tests describe **behavior** through a public interface: "given this input, the user sees that" or "this API returns 403 for a non-owner". They let you refactor with confidence. Prioritize by risk: business rules, calculations, permission checks, parsing and edge cases, the main user flows, and a regression test for every bug you fix. Skip tests that only restate the code, because they cost upkeep and catch nothing.',
      sayIt: 'Test the behavior that matters most and is most likely to break, through public interfaces, not trivial code or internal details.',
      docs: { title: 'Kent C. Dodds: Write tests. Not too many. Mostly integration.', url: 'https://kentcdodds.com/blog/write-tests' },
    },
    {
      id: 'test-coverage-1',
      prompt: 'A project has 100% code coverage. What does that tell you?',
      options: [
        { text: 'Every line ran during the tests, but not that the tests check the right results or cover the important cases', why: 'Correct. A test with no assertions can still produce full coverage.' },
        { text: 'The code has no bugs left in it, because every line of the code has been tested at least one time by the suite', why: 'Running a line is not the same as checking it behaves correctly for all inputs.' },
        { text: 'The tests are high quality, since a coverage tool also checks that each assertion compares the correct values', why: 'Coverage tools only record which lines and branches ran, not what was asserted.' },
        { text: 'The project no longer needs end-to-end tests, because unit tests already reach every possible path through the app', why: 'Full unit coverage says nothing about whether the parts work together in a real browser.' },
      ],
      answer: 0,
      explanation:
        'Coverage is a useful flashlight: low coverage in an important module shows where tests are missing. As a target it backfires, because people write tests that run code without checking it. Branch coverage (both sides of every `if`) is more telling than line coverage. Treat a coverage report as a way to find untested code, not as proof of quality.',
      sayIt: 'Coverage only shows which code ran during tests, not whether the tests check the right things, so use it to find gaps, not as a goal.',
      docs: { title: 'Martin Fowler: Test coverage', url: 'https://martinfowler.com/bliki/TestCoverage.html' },
    },
    {
      id: 'test-aaa-1',
      prompt: 'What does the Arrange, Act, Assert pattern describe?',
      options: [
        { text: 'A clear test structure: set up the data, do the one action being tested, then check the result', why: 'Correct. Each test reads like a short story about one behavior.' },
        { text: 'The order in which a test runner runs files: setup files first, then test files, then the reports', why: 'That is about the runner, not about how one test is written.' },
        { text: 'A rule that each test file needs exactly three tests: one to arrange, one to act and one to assert', why: 'The three parts are steps inside a single test.' },
        { text: 'A code review checklist that a team goes through before it is allowed to merge new tests into main', why: 'It describes the shape of a test, not a review process.' },
      ],
      answer: 0,
      explanation:
        'Arrange, Act, Assert (also known as Given, When, Then) keeps tests readable: you can see what was set up, what happened, and what is expected. Test one behavior per test and name it after that behavior ("shows an error when the email is taken"), so a failure tells you what broke without opening the file.',
      example: {
        lang: 'ts',
        code: `test('applies a 10% discount to orders over 100', () => {
  // Arrange
  const order = { items: [{ price: 120, quantity: 1 }] };

  // Act
  const total = calculateTotal(order);

  // Assert
  expect(total).toBe(108);
});`,
      },
      sayIt: 'Arrange, Act, Assert means set up, do one thing, then check the result, so each test clearly covers one behavior.',
      docs: { title: 'Martin Fowler: Given When Then', url: 'https://martinfowler.com/bliki/GivenWhenThen.html' },
    },

    // --- Mocking ----------------------------------------------------------------------
    {
      id: 'test-mock-1',
      prompt: 'When is mocking (replacing a real dependency with a fake in a test) a good idea?',
      options: [
        { text: 'At the edges of your system: network calls, payment providers, email, the clock and random numbers', why: 'Correct. Those are slow, costly, or not deterministic, so fakes make tests fast and repeatable.' },
        { text: 'For every function the code under test calls, so that each test only ever runs a single function on its own', why: 'Mocking your own internals ties tests to the implementation and hides bugs in how parts connect.' },
        { text: 'Never, because a test that uses a mock is not testing real code and cannot give you any useful confidence', why: 'Mocks at the boundaries are normal; nobody wants a test that charges a real card.' },
        { text: 'Whenever a test fails, so the failing dependency is replaced with a fake that returns the expected value', why: 'That silences the test instead of fixing the bug it found.' },
      ],
      answer: 0,
      explanation:
        'Terms you will hear: a **stub** returns canned answers, a **spy** records how it was called, and a **mock** is a fake with expectations about its calls (people often say "mock" for all of them). The more you mock, the less the test proves, because a mock only behaves the way you assumed the real thing behaves. Mock the things you do not control at the edges, and let your own code run for real.',
      sayIt: 'Mock the edges you do not control, like the network, payments and time, and let your own code run for real.',
      docs: { title: 'Vitest docs: Mocking', url: 'https://vitest.dev/guide/mocking' },
    },
    {
      id: 'test-msw-1',
      prompt: 'A component fetches data with `fetch`. What is a robust way to control that data in tests?',
      options: [
        { text: 'Intercept requests at the network level with a tool like Mock Service Worker and return fixed responses', why: 'Correct. The component, its data hooks and `fetch` all run for real; only the server is faked.' },
        { text: 'Call the real production API from the tests, so the component is tested with exactly the data users will see', why: 'Tests then depend on live data and uptime, become slow and flaky, and may change real data.' },
        { text: 'Add a `testData` prop to every component that skips fetching when it is set, so tests can pass data directly', why: 'Test-only code paths in production components mean the real fetching code never gets tested.' },
        { text: 'Replace the global `fetch` with a function that returns the same response for every URL and every method', why: 'It works for trivial cases but ignores URLs, methods and errors, so it hides real request bugs.' },
      ],
      answer: 0,
      explanation:
        'Mock Service Worker (MSW) defines request handlers like "`GET /api/user` returns this JSON". In tests it intercepts requests in Node; in the browser it can do the same with a service worker for local development. Your code does not know it is being mocked, so switching from `fetch` to TanStack Query or axios does not break the tests. You can also return errors or slow responses to test loading and error states.',
      example: {
        lang: 'ts',
        code: `import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  http.get('/api/user', () => HttpResponse.json({ name: 'Ada' })),
);

beforeAll(() => server.listen());
afterEach(() => server.resetHandlers());
afterAll(() => server.close());`,
      },
      sayIt: 'Fake the server, not your code: a tool like Mock Service Worker intercepts requests so the real fetching code runs in tests.',
      docs: { title: 'Mock Service Worker docs', url: 'https://mswjs.io/docs/' },
    },
    {
      id: 'test-time-1',
      prompt: 'A function shows "Expires today" based on the current date. How do you test it reliably?',
      options: [
        { text: 'Control time in the test, with fake timers like `vi.setSystemTime` or by passing the current date in', why: 'Correct. The test always runs on the same known date.' },
        { text: 'Run the test only on days when the expected result is true, and skip it on the other days of the week', why: 'A test that depends on the calendar is not a reliable test.' },
        { text: 'Compute the expected value in the test with `new Date()`, the same way that the function computes it', why: 'Repeating the implementation in the test means a bug in it is repeated too, and runs near midnight can still fail.' },
        { text: 'Leave the date logic untested, because anything that depends on the current time cannot be tested at all', why: 'Time is easy to control with fake timers or by injecting a clock.' },
      ],
      answer: 0,
      explanation:
        'Code that reads the current time, random numbers or the environment is not deterministic. Either inject the dependency (`isExpired(item, now)`) or use the test runner\'s fake timers: `vi.useFakeTimers()` with `vi.setSystemTime(new Date(\'2026-03-01T10:00:00Z\'))` in Vitest, and the same idea in Jest. Fake timers also let you skip ahead through `setTimeout` delays without waiting. Remember time zones: set one for the test run, or use UTC dates.',
      sayIt: 'Make time-dependent tests deterministic by faking the clock or passing the current date in.',
      docs: { title: 'Vitest docs: Mocking timers and dates', url: 'https://vitest.dev/guide/mocking/timers' },
    },

    // --- Reliable tests ---------------------------------------------------------------
    {
      id: 'test-flaky-1',
      prompt: 'An end-to-end test passes most of the time but sometimes fails with no code change. What is the most likely kind of cause?',
      options: [
        { text: 'Timing or shared state: a fixed sleep, a race with a network call, or data left over from another test', why: 'Correct. Flaky tests usually come from not waiting for the right condition, or from tests affecting each other.' },
        { text: 'The test runner is random by design, so a small share of failures is expected and is fine to just ignore', why: 'Ignoring flaky failures teaches the team to ignore real failures too.' },
        { text: 'The computer is too slow, so the fix is to add `waitForTimeout(5000)` before every step of the test', why: 'Longer sleeps make the suite slower and only make the failure rarer, not gone.' },
        { text: 'The code has a bug that appears only on some days, so the test should be deleted to keep the pipeline green', why: 'Deleting it hides a possible real bug. Find the cause first.' },
      ],
      answer: 0,
      explanation:
        'Common causes of flakiness: waiting a fixed time instead of for a condition, tests that depend on the order they run in or on shared data, real network calls, the current date, and animations. Fixes: wait for what you actually need (an element, a response), give each test its own data, mock what you do not control, and quarantine a flaky test and fix it quickly rather than retrying it forever.',
      sayIt: 'Flaky tests usually come from timing or shared state, so wait for real conditions and keep each test independent.',
      docs: { title: 'Martin Fowler: Eradicating non-determinism in tests', url: 'https://martinfowler.com/articles/nonDeterminism.html' },
    },
    {
      id: 'test-isolation-1',
      prompt: 'Test B passes when run alone but fails when run after test A. What does that point to?',
      options: [
        { text: 'The tests share state, such as data in a database, a module variable or a mock that was not reset', why: 'Correct. Each test should set up what it needs and not depend on others.' },
        { text: 'Test B is fine; tests are meant to run in a fixed order, so it should be renamed so that it always runs first', why: 'Relying on order breaks as soon as the runner runs tests in parallel or in a different order.' },
        { text: 'The test runner has a bug, because the same test must always give the same result no matter what ran before', why: 'It should, which is why a different result means the tests are leaking state into each other.' },
        { text: 'Test A is too slow, and test B starts before test A has completely finished running all of its steps', why: 'Tests in one file run one after another; the problem is what A leaves behind.' },
      ],
      answer: 0,
      explanation:
        'Tests should be **isolated**: each one creates its own data, and anything global is reset afterwards (`afterEach(() => vi.restoreAllMocks())`, clearing the DOM, rolling back a database transaction). Playwright gives every test a fresh browser context, with its own cookies and storage, for this reason. Isolated tests can run in parallel and in any order, and a failure points at one test.',
      sayIt: 'Each test should set up its own data and clean up after itself, so tests pass in any order and in parallel.',
      docs: { title: 'Playwright docs: Make tests as isolated as possible', url: 'https://playwright.dev/docs/best-practices#make-tests-as-isolated-as-possible' },
    },
    {
      id: 'test-regression-1',
      prompt: 'You are about to fix a reported bug. What is a good habit before changing the code?',
      options: [
        { text: 'Write a test that reproduces the bug and fails, then fix the code until the test passes', why: 'Correct. You prove you understood the bug, and the test stops it from coming back.' },
        { text: 'Delete the tests for that area, since they did not catch the bug and so they have no value', why: 'They still guard everything else. Add the missing case instead.' },
        { text: 'Fix it quickly and check by hand in the browser, because a bug that has been fixed rarely comes back', why: 'Bugs come back surprisingly often after refactors. A test makes the fix stick.' },
        { text: 'Raise the coverage threshold in CI first, so that any similar bug will be caught on its own later', why: 'The bug ran through covered code anyway; coverage does not check behavior.' },
      ],
      answer: 0,
      explanation:
        'A failing test first confirms you can reproduce the bug and that your fix is what made it pass. It also becomes a **regression test**: if a later change brings the bug back, CI catches it before users do. It is also the quickest way into test-driven development on code that has few tests.',
      sayIt: 'Before fixing a bug, write a failing test that reproduces it; the fix makes it pass and the test stops the bug coming back.',
      docs: { title: 'Wikipedia: Regression testing', url: 'https://en.wikipedia.org/wiki/Regression_testing' },
    },
    {
      id: 'test-tdd-1',
      prompt: 'What is test-driven development (TDD)?',
      options: [
        { text: 'A short loop: write a failing test, write just enough code to pass it, then refactor, and repeat', why: 'Correct. Known as red, green, refactor.' },
        { text: 'Writing every test for a feature only after the whole feature is finished and has been released', why: 'That is testing after the fact, the opposite order to TDD.' },
        { text: 'Letting the QA team write all the tests, while developers write only the production code itself', why: 'In TDD the developer writes the tests as part of writing the code.' },
        { text: 'Generating the code automatically from the tests, so that developers write only the tests by hand', why: 'You still write the code; the tests guide its design one step at a time.' },
      ],
      answer: 0,
      explanation:
        '**Red**: write a small test for the next bit of behavior and watch it fail. **Green**: write the simplest code that passes. **Refactor**: clean up with the tests as a safety net. Writing the test first makes you design the interface from the caller\'s side and keeps every line covered. It fits logic with clear inputs and outputs very well; for exploratory UI work, many people write tests right after instead.',
      sayIt: 'TDD is a red, green, refactor loop: write a failing test, make it pass with the simplest code, then clean up.',
      docs: { title: 'Martin Fowler: Test-driven development', url: 'https://martinfowler.com/bliki/TestDrivenDevelopment.html' },
    },

    // --- Tools ------------------------------------------------------------------------
    {
      id: 'testing-1',
      prompt: 'Which test follows React Testing Library\'s philosophy?',
      options: [
        { text: 'Get the button by role and name (`getByRole(\'button\', { name: /save/i })`), click it, check the message', why: 'Correct. It tests what the user sees and does.' },
        { text: 'Check that the component\'s internal `isSaving` state became `true` after the button was clicked', why: 'That tests implementation details; a refactor breaks the test even if the behavior is identical.' },
        { text: 'Snapshot the whole component tree and approve every snapshot change when the tests run again', why: 'Big snapshots are approved without reading and rarely catch real bugs.' },
        { text: 'Select elements by their CSS class names, since those are stable and easy to read in tests', why: 'Class names are implementation details that change with styling. Roles and text match how users find things.' },
      ],
      answer: 0,
      explanation:
        'Testing Library\'s query priority: `getByRole` (with a `name`) first, then `getByLabelText` for form fields, then `getByText`, and `getByTestId` only as a last resort. Querying by role also nudges you toward accessible markup: if a test cannot find the button by role and name, a screen reader user cannot either. Because the test only uses what the user sees, refactoring the component does not break it.',
      docs: { title: 'Testing Library: Query priority', url: 'https://testing-library.com/docs/queries/about#priority' },
    },
    {
      id: 'test-rtl-queries-1',
      prompt: 'In React Testing Library, how do you check that an error message is NOT on the screen?',
      options: [
        { text: '`expect(screen.queryByText(/error/i)).not.toBeInTheDocument()`, since `queryBy` returns `null` when nothing matches', why: 'Correct. `queryBy` is the variant meant for asserting absence.' },
        { text: '`expect(screen.getByText(/error/i)).not.toBeInTheDocument()`, since `getBy` returns `null` when nothing matches', why: '`getBy` throws when nothing matches, so the test fails before the assertion even runs.' },
        { text: '`await screen.findByText(/error/i)`, since `findBy` resolves to `undefined` when the element does not appear', why: '`findBy` rejects after its timeout when nothing appears, and it is meant for waiting for things to show up.' },
        { text: '`expect(container.innerHTML).toBe(\'\')`, since an empty container is the only way to prove the message is gone', why: 'That fails as soon as anything else renders, and it does not say what you are checking.' },
      ],
      answer: 0,
      explanation:
        'Testing Library queries come in three variants. `getBy...` returns the element or **throws**: use it when the element should be there. `queryBy...` returns the element or **`null`**: use it to assert something is absent. `findBy...` returns a **promise** that waits for the element to appear: use it for anything that shows up asynchronously. Each has an `...All` form for several matches.',
      sayIt: 'getBy throws when nothing matches, queryBy returns null for checking absence, and findBy waits for something to appear.',
      docs: { title: 'Testing Library: Types of queries', url: 'https://testing-library.com/docs/queries/about/#types-of-queries' },
    },
    {
      id: 'test-rtl-async-1',
      prompt: 'After clicking "Load", a list appears once a request finishes. The test uses `getByText` right after the click and fails. What is the fix?',
      options: [
        { text: 'Use `await screen.findByText(...)`, which keeps retrying until the element appears or a timeout passes', why: 'Correct. It waits for the asynchronous update instead of checking once, too early.' },
        { text: 'Add `await new Promise((r) => setTimeout(r, 2000))` after the click, so the request has time to finish', why: 'Fixed sleeps make tests slow and still fail when the request takes longer.' },
        { text: 'Wrap the expectation in a `try` / `catch` block, so that the test does not fail when the element is missing', why: 'Then the test passes even when the feature is broken.' },
        { text: 'Remove the request from the component, since components that fetch data cannot be tested with this library', why: 'They can. Mock the network and wait for the result with `findBy` or `waitFor`.' },
      ],
      answer: 0,
      explanation:
        '`getBy` checks the DOM once, right now. Anything that appears after a promise, a timer or a state update needs waiting: `findBy` for one element, or `waitFor(() => expect(...))` for any assertion. They retry until the check passes or time runs out (1 second by default). Pair this with a mocked network (MSW) so the data is predictable.',
      example: {
        lang: 'tsx',
        code: `const user = userEvent.setup();
render(<Products />);

await user.click(screen.getByRole('button', { name: /load/i }));

expect(await screen.findByText('Blue mug')).toBeInTheDocument();`,
      },
      sayIt: 'Wait for asynchronous UI with findBy or waitFor, which retry until the element appears, instead of checking once with getBy.',
      docs: { title: 'Testing Library: Async methods', url: 'https://testing-library.com/docs/dom-testing-library/api-async/' },
    },
    {
      id: 'test-user-event-1',
      prompt: 'Why does Testing Library recommend `user-event` over `fireEvent` for simulating interactions?',
      options: [
        { text: '`user-event` simulates the full interaction a real user causes, such as focus, key presses and input events', why: 'Correct. Typing fires keydown, keypress, input and keyup for each character, like a browser.' },
        { text: '`fireEvent` was removed from Testing Library, so `user-event` is the only remaining way to interact in tests', why: '`fireEvent` still exists and is fine for events a user cannot easily trigger.' },
        { text: '`user-event` skips the event handlers and sets the component\'s state directly, which makes tests run faster', why: 'It goes through the DOM and your real event handlers, the same as a user would.' },
        { text: '`user-event` works only in end-to-end tests, while `fireEvent` is meant for unit tests of single functions', why: 'Both run in the same component tests (jsdom or happy-dom).' },
      ],
      answer: 0,
      explanation:
        '`fireEvent.change(input, { target: { value: \'hi\' } })` dispatches a single event. A real user clicking an input and typing causes focus, pointer events and many keyboard and input events, and some components depend on those. `user-event` reproduces that sequence, and it also refuses to click elements a user could not click (such as ones hidden with `pointer-events: none`). Create it with `userEvent.setup()` and `await` each action.',
      sayIt: 'user-event simulates the whole sequence of events a real user causes, while fireEvent dispatches a single event.',
      docs: { title: 'Testing Library: user-event', url: 'https://testing-library.com/docs/user-event/intro/' },
    },
    {
      id: 'test-playwright-wait-1',
      prompt: 'In Playwright, why write `await expect(page.getByText(\'Saved\')).toBeVisible()` instead of adding `page.waitForTimeout(3000)` first?',
      options: [
        { text: 'Playwright assertions retry until the condition is true or a timeout passes, so the test waits exactly as long as needed', why: 'Correct. Web-first assertions and auto-waiting replace fixed sleeps.' },
        { text: '`waitForTimeout` does not work in Playwright at all, and it throws an error as soon as a test tries to call it', why: 'It exists, but Playwright\'s docs discourage it in tests because it causes slow and flaky runs.' },
        { text: 'Both do the same thing, and `expect` is only preferred because it is a shorter line to write in the test file', why: 'A fixed wait is either too long (slow) or too short (flaky); a retrying assertion is neither.' },
        { text: '`toBeVisible` takes a screenshot and compares it with a saved one, which is more reliable than waiting', why: 'That describes visual comparison (`toHaveScreenshot`), not `toBeVisible`.' },
      ],
      answer: 0,
      explanation:
        'Playwright **auto-waits** before actions: `click()` waits until the element is attached, visible, stable and enabled. **Web-first assertions** like `toBeVisible`, `toHaveText` and `toHaveURL` keep retrying until they pass or time out. Locate elements the way users find them (`getByRole`, `getByLabel`, `getByText`) rather than by CSS classes, which change with styling.',
      sayIt: 'Playwright auto-waits and its assertions retry until they pass, so you never need fixed sleeps in tests.',
      docs: { title: 'Playwright docs: Assertions', url: 'https://playwright.dev/docs/test-assertions' },
    },
  ],
};
