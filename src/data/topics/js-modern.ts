import type { Topic } from '../types';

export const jsModern: Topic = {
  slug: 'js-modern',
  title: 'JavaScript: syntax, arrays, equality, values',
  blurb: 'Destructuring, spread, modules, array methods, truthiness and references.',
  questions: [
    {
      id: 'modern-nullish-1',
      prompt: 'What is the difference between `??` and `||` when you set a default value?',
      options: [
        { text: "`??` falls back only for `null` or `undefined`; `||` also falls back for `0`, `''` and `false`", why: 'Correct. `||` falls back for any falsy value, while `??` keeps valid values like `0` and the empty string.' },
        { text: "`||` falls back only for `null` or `undefined`; `??` also falls back for `0`, `''` and `false`", why: 'This is reversed. `||` is the one that treats every falsy value as missing.' },
        { text: 'They work the same way, but `??` is newer syntax that very old browsers cannot run', why: 'They differ for falsy values like `0`. Browser support is not the important difference.' },
        { text: '`??` throws an error when the left side is `null`, while `||` returns the right side', why: '`??` never throws. It returns the right side when the left side is `null` or `undefined`.' },
      ],
      answer: 0,
      explanation:
        'Nullish coalescing (`??`) is usually what you want for defaults, because `0`, `\'\'` and `false` are often valid values (a quantity of zero, an empty search, a disabled flag). `||` is a common source of bugs like "the price shows 10 when it should be 0".',
      example: {
        lang: 'js',
        code: `const count = 0;
const a = count || 10; // 10 (0 is falsy)
const b = count ?? 10; // 0  (0 is not null or undefined)`,
      },
      docs: { title: 'MDN: Nullish coalescing operator (??)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Nullish_coalescing' },
    },
    {
      id: 'modern-equality-1',
      prompt: 'What is the difference between `==` and `===`?',
      options: [
        { text: '`==` converts both values to a common type before comparing; `===` compares type and value as is', why: 'Correct. `===` (strict equality) never converts types, so a string and a number are never equal.' },
        { text: '`===` converts both values to a common type before comparing; `==` compares type and value as is', why: 'This is reversed. `==` (loose equality) is the one that converts types.' },
        { text: '`==` compares values, while `===` checks whether both sides are the same object in memory', why: 'Both compare objects by reference and primitives by value. The real difference is type conversion.' },
        { text: 'They only behave differently for `null` and `undefined`; for strings and numbers they match', why: "`'5' == 5` is `true` but `'5' === 5` is `false`, so they differ for strings and numbers too." },
      ],
      answer: 0,
      explanation:
        'Loose equality has surprising rules (`0 == \'\'` is true, `null == undefined` is true, `[] == false` is true). Strict equality is predictable, so the rule of thumb is to always use `===` and `!==`. The one common exception some teams allow is `x == null` to check for both null and undefined at once.',
      example: {
        lang: 'js',
        code: `'5' == 5;          // true  (the string is converted)
'5' === 5;         // false (different types)
null == undefined; // true
0 == '';           // true`,
      },
      docs: { title: 'MDN: Equality comparisons and sameness', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Equality_comparisons_and_sameness' },
    },
    {
      id: 'modern-falsy-1',
      prompt: 'Which of these values is **truthy**?',
      options: [
        { text: "`'0'` (the string zero)", why: 'Any non-empty string is truthy, including `\'0\'` and `\'false\'`.' },
        { text: '`0`', why: 'The number zero is one of the falsy values.' },
        { text: "`''` (empty string)", why: 'The empty string is falsy.' },
        { text: '`NaN`', why: '`NaN` is falsy.' },
      ],
      answer: 0,
      explanation:
        'There are only a handful of falsy values: `false`, `0`, `-0`, `0n`, `\'\'`, `null`, `undefined` and `NaN`. Everything else is truthy, including `\'0\'`, `\'false\'`, `[]` and `{}`. In React this matters for `{count && <Badge />}`: if `count` is `0`, React renders the `0`. Use `{count > 0 && <Badge />}` instead.',
      docs: { title: 'MDN: Truthy', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Truthy' },
    },
    {
      id: 'modern-traps-1',
      prompt: 'Which statement is true?',
      options: [
        { text: "`typeof null` is `'object'`", why: 'Correct, and it is a famous historical bug in JavaScript that can never be fixed without breaking the web.' },
        { text: '`NaN === NaN` is `true`', why: '`NaN` is the only value not equal to itself. Use `Number.isNaN(x)` to test for it.' },
        { text: "`typeof []` is `'array'`", why: 'Arrays are objects, so `typeof []` is `\'object\'`. Use `Array.isArray()` to check for arrays.' },
        { text: "`typeof undefined` is `'null'`", why: '`typeof undefined` is `\'undefined\'`.' },
      ],
      answer: 0,
      explanation:
        'Because `typeof null === \'object\'`, a check like `typeof x === \'object\'` lets `null` through, so you often see `x !== null && typeof x === \'object\'`. Know the safe checks: `Array.isArray`, `Number.isNaN`, and `x == null` (or `x === null || x === undefined`).',
      docs: { title: 'MDN: typeof', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/typeof' },
    },
    {
      id: 'modern-mutate-1',
      prompt: 'Which array method returns a new array and does **not** change the original?',
      options: [
        { text: '`map()`', why: '`map` builds and returns a new array; the original is untouched.' },
        { text: '`sort()`', why: '`sort` sorts in place and returns the same (now mutated) array.' },
        { text: '`push()`', why: '`push` adds to the original array and returns the new length.' },
        { text: '`splice()`', why: '`splice` removes or inserts items in place.' },
      ],
      answer: 0,
      explanation:
        'Non-mutating: `map`, `filter`, `reduce`, `find`, `some`, `every`, `slice`, `concat`, and the newer `toSorted`, `toReversed`, `toSpliced`, `with`. Mutating: `sort`, `reverse`, `push`, `pop`, `shift`, `unshift`, `splice`, `fill`. React state must not be mutated, so prefer the first group or copy first: `[...arr].sort()`.',
      docs: { title: 'MDN: Copying and mutating array methods', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array#copying_methods_and_mutating_methods' },
    },
    {
      id: 'modern-reduce-1',
      prompt: 'What are the array methods `filter`, `map` and `reduce` each for?',
      options: [
        { text: '`filter` keeps items that pass a test, `map` transforms each item, `reduce` combines them into one value', why: 'Correct. Together they cover most "select, transform, summarize" work on arrays.' },
        { text: '`filter` transforms each item, `map` removes items that fail a test, `reduce` sorts them by a key', why: 'The first two are swapped, and `reduce` does not sort: it boils the array down to a single value.' },
        { text: 'All three change the original array in place and return it, which is why calls can be chained', why: 'None of them mutates the array. They chain because `filter` and `map` return new arrays.' },
        { text: '`reduce` removes duplicates, `filter` removes falsy items, and `map` turns the array into an object', why: '`filter` uses whatever test you pass, `map` returns an array of the same length, and `reduce` combines items into one value.' },
      ],
      answer: 0,
      explanation:
        '`filter` keeps items that pass a test, `map` transforms each item, `reduce` boils the array down to one value. Always pass the initial value (`0` below); without it, `reduce` uses the first item as the start and throws on an empty array.',
      example: {
        lang: 'js',
        code: `[1, 2, 3, 4]
  .filter(n => n % 2 === 0)       // [2, 4]
  .map(n => n * 10)               // [20, 40]
  .reduce((sum, n) => sum + n, 0); // 60`,
      },
      docs: { title: 'MDN: Array.prototype.reduce()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/reduce' },
    },
    {
      id: 'modern-find-1',
      prompt: 'When would you use `find` instead of `filter`?',
      options: [
        { text: 'When you need only the first item that matches, not a new array of every item that matches', why: 'Correct. `find` returns the first match (or `undefined`) and stops looking as soon as it finds one.' },
        { text: 'When the array is very large, because `find` checks items in parallel and `filter` does not', why: 'Neither method runs in parallel. `find` can be faster only because it stops at the first match.' },
        { text: 'When you need the position of the match, because `find` returns its index in the array', why: 'That is `findIndex`, which returns the position or `-1`. `find` returns the item itself.' },
        { text: 'When you want a `true` or `false` answer to whether any item in the array passes the test', why: 'That is `some`. `find` returns the matching item, not a boolean.' },
      ],
      answer: 0,
      explanation:
        '`find` returns the first matching element or `undefined`. `findIndex` returns its position or `-1`. `some` returns `true` if at least one matches; `every` returns `true` if all match. Choosing the most specific method makes code read like English.',
      example: {
        lang: 'js',
        code: `const nums = [1, 2, 3, 4];
nums.find(n => n > 2);      // 3
nums.filter(n => n > 2);    // [3, 4]
nums.findIndex(n => n > 2); // 2
nums.some(n => n > 2);      // true`,
      },
      docs: { title: 'MDN: Array.prototype.find()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array/find' },
    },
    {
      id: 'modern-destructure-1',
      prompt: 'What is destructuring, and when does a destructuring default value apply?',
      options: [
        { text: 'Unpacking object or array values into variables; a default applies only when a value is `undefined`', why: 'Correct. A missing property counts as `undefined`, but `null`, `0` and `\'\'` are kept as they are.' },
        { text: 'Unpacking object or array values into variables; a default applies when a value is any falsy value', why: 'Defaults ignore `null`, `0`, `\'\'` and `false`. Only `undefined` (including a missing property) triggers them.' },
        { text: 'Deleting properties from an object to free memory; a default restores a property after deletion', why: 'Destructuring never changes the source object. It only reads values into new variables.' },
        { text: 'Turning an object into an array of its values; a default is used when the object has no keys', why: 'That is closer to `Object.values`. Destructuring creates separate variables from the parts you name.' },
      ],
      answer: 0,
      explanation:
        'Destructuring defaults only replace `undefined`, not `null`, `0` or `\'\'`. You can also rename (`const { name: userName } = user`) and destructure nested objects (`const { address: { city } } = user`). In React you see destructuring everywhere: props, `useState` tuples, and hook return values.',
      example: {
        lang: 'js',
        code: `const { name, age = 18 } = { name: 'Sam', age: undefined };
// name = 'Sam', age = 18

const { size = 'md' } = { size: null };
// size = null (null is not replaced)`,
      },
      docs: { title: 'MDN: Destructuring', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Destructuring' },
    },
    {
      id: 'modern-spread-1',
      prompt: 'What does the spread syntax (`...`) do when you build a new object from other objects?',
      options: [
        { text: 'Copies their own properties into a new object; later properties overwrite earlier ones with the same key', why: 'Correct. That is why `{ ...defaults, ...overrides }` lets the overrides win.' },
        { text: 'Merges them deeply, so nested objects are combined key by key instead of being replaced as a whole', why: 'Spread is shallow. A nested object from a later source replaces the earlier one completely.' },
        { text: 'Creates a new object that stays linked to the sources, so later changes to them also show up in it', why: 'Top-level properties are copied at that moment, so later changes to the sources do not appear. Only nested objects are shared.' },
        { text: 'Keeps the first value it sees for each key, so later objects can add new keys but not change old ones', why: 'It is the other way round: the last value for a key wins.' },
      ],
      answer: 0,
      explanation:
        'Spread (`...`) expands an object or array into a new one. Rest uses the same syntax to collect items: `function sum(...nums)` or `const { id, ...rest } = obj`. Spread is a **shallow** copy: nested objects are still shared.',
      example: {
        lang: 'js',
        code: `const defaults = { theme: 'light', size: 'md' };
const overrides = { theme: 'dark' };
const merged = { ...defaults, ...overrides };
// { theme: 'dark', size: 'md' }`,
      },
      docs: { title: 'MDN: Spread syntax', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Spread_syntax' },
    },
    {
      id: 'modern-copy-1',
      prompt: 'What is the difference between a shallow copy and a deep copy of an object?',
      options: [
        { text: 'A shallow copy shares nested objects with the original; a deep copy duplicates every level of nesting', why: 'Correct. Changing a nested object through a shallow copy also changes the original.' },
        { text: 'A shallow copy duplicates every level of nesting; a deep copy shares nested objects with the original', why: 'This is reversed. "Shallow" means only the top level is new.' },
        { text: 'A shallow copy copies only the keys and sets every value to `undefined` until you assign it again', why: 'A shallow copy copies the values too. Primitive values are copied, and nested objects are shared by reference.' },
        { text: 'A deep copy also copies the prototype and methods, which a shallow copy always leaves behind', why: 'The difference is about nested objects. `structuredClone` actually does not keep class prototypes or copy functions.' },
      ],
      answer: 0,
      explanation:
        'Primitives are copied by value; objects and arrays are shared by reference. For a deep copy use `structuredClone(original)`. In React, when updating nested state, copy each level you change: `setUser(u => ({ ...u, address: { ...u.address, city: \'Paris\' } }))`.',
      example: {
        lang: 'js',
        code: `const original = { name: 'Sam', address: { city: 'Oslo' } };

const shallow = { ...original };
shallow.address.city = 'Paris';
original.address.city; // 'Paris' (address is shared)

const deep = structuredClone(original);
deep.address.city = 'Rome';
original.address.city; // still 'Paris'`,
      },
      docs: { title: 'MDN: Shallow copy', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Shallow_copy' },
    },
    {
      id: 'modern-optional-1',
      prompt: 'What does `user?.address?.city` do when `user.address` is `undefined`?',
      options: [
        { text: 'Returns `undefined` instead of throwing', why: 'Optional chaining stops at `null`/`undefined` and returns `undefined` for the whole expression.' },
        { text: 'Throws "Cannot read properties of undefined"', why: 'That is what `user.address.city` would do. The `?.` exists precisely to avoid this.' },
        { text: "Returns an empty string `''`", why: 'Optional chaining returns `undefined`, never a made-up default. Combine with `??` for a default.' },
        { text: 'Creates the missing `address` object', why: 'Optional chaining only reads; it never creates properties.' },
      ],
      answer: 0,
      explanation:
        'Optional chaining also works for calls and indexes: `onClick?.()`, `items?.[0]`. Pair it with nullish coalescing for defaults: `user?.address?.city ?? \'Unknown\'`. Do not overuse it: if a value should always exist, a loud error is better than silently rendering nothing.',
      docs: { title: 'MDN: Optional chaining (?.)', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/Optional_chaining' },
    },
    {
      id: 'modern-modules-1',
      prompt: 'What is the difference between named exports and a default export in ES modules?',
      options: [
        { text: 'A module can have many named exports, imported by exact name, but only one default, named freely', why: 'Correct. Named imports use braces and the exported name (or `as`); the default import can take any name.' },
        { text: 'A module can have many default exports but only one named export, which is imported with braces', why: 'This is reversed. There is at most one default export per module.' },
        { text: 'Named exports are loaded lazily when first used, while the default export loads with the page', why: 'Both are static imports that load together. For lazy loading you use dynamic `import()`.' },
        { text: 'Named exports only work in Node.js, while browsers only understand modules with a default export', why: 'Both kinds work everywhere ES modules are supported, in browsers and in Node.js.' },
      ],
      answer: 0,
      explanation:
        'A module can have many named exports but only one default export. Named exports must be imported by their exact name (or renamed with `as`), which helps refactoring and autocomplete. Many teams prefer named exports everywhere for consistency. Frameworks sometimes require default exports (for example Next.js `page.tsx` files).',
      example: {
        lang: 'js',
        code: `// math.js
export const add = (a, b) => a + b;
export default function multiply(a, b) { return a * b; }

// app.js
import multiply, { add } from './math.js';`,
      },
      docs: { title: 'MDN: JavaScript modules', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Modules' },
    },
    {
      id: 'modern-arrow-1',
      prompt: 'Which is **not** true about arrow functions?',
      options: [
        { text: 'They can be used as constructors with `new`', why: 'Correct choice: this statement is false. Calling `new` on an arrow function throws a TypeError.' },
        { text: 'They do not have their own `this`', why: 'This is true; they use the `this` of the surrounding code.' },
        { text: 'They can return an object literal if it is wrapped in parentheses', why: 'This is true: `() => ({ id: 1 })`. Without parentheses the braces are read as a function body.' },
        { text: 'They do not have their own `arguments` object', why: 'This is true. Use rest parameters (`...args`) instead.' },
      ],
      answer: 0,
      explanation:
        'Arrow functions are shorter and have lexical `this` and `arguments`, but no `prototype`, so they cannot be constructors. They are perfect for callbacks and React components. Use regular functions (or class methods) when you need your own `this`, for example object methods.',
      docs: { title: 'MDN: Arrow functions', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions' },
    },
    {
      id: 'modern-delegation-1',
      prompt: 'You have a list with 1,000 clickable items. What is event delegation?',
      options: [
        { text: 'One listener on the parent handles clicks for all children, because events bubble up', why: 'Correct. Check `event.target` (often with `closest()`) to find which item was clicked.' },
        { text: 'Adding a separate listener to each of the 1,000 items, so every click is handled locally', why: 'That is the approach delegation replaces. It uses more memory and misses items added later.' },
        { text: 'Passing the click handler to a Web Worker, so handling clicks never blocks the main thread', why: 'Workers cannot access the DOM or its events.' },
        { text: 'Stopping events from bubbling with `stopPropagation()`, so only the clicked item reacts', why: 'Delegation relies on bubbling. Stopping it would break delegation.' },
      ],
      answer: 0,
      explanation:
        'Most DOM events travel from the target up through its ancestors (bubbling). A parent listener therefore sees every child\'s click. Benefits: fewer listeners and it works for elements added later. React actually uses delegation internally: it attaches listeners at the root and dispatches to your components.',
      example: {
        lang: 'js',
        code: `list.addEventListener('click', (e) => {
  const item = e.target.closest('li[data-id]');
  if (item) openItem(item.dataset.id);
});`,
      },
      docs: { title: 'MDN: Event delegation', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Scripting/Event_bubbling#event_delegation' },
    },
    {
      id: 'modern-template-1',
      prompt: 'What do template literals (strings in backticks) give you over regular quoted strings?',
      options: [
        { text: 'Embedded `${expression}` values, strings that span lines, and tagged templates', why: 'Correct. Those three features are what backticks add.' },
        { text: 'Faster string building, because each template is compiled once when the code is built', why: 'There is no build step involved, and speed is not the point of template literals.' },
        { text: 'Automatic HTML escaping, so any value inserted with `${}` is safe to put in the DOM', why: 'Template literals do not escape anything. Putting user input into `innerHTML` this way is an XSS risk.' },
        { text: 'Support for Unicode characters and emoji, which quoted strings are not able to hold', why: 'Every JavaScript string supports Unicode, whichever quotes you use.' },
      ],
      answer: 0,
      explanation:
        'Template literals (backticks) support interpolation with `${expression}` and multi-line strings. Tagged templates (a function name placed right before the backtick, like css or sql) let a function process the parts, which libraries use for styling and safe SQL.',
      example: {
        lang: 'js',
        code: `const total = \`Total: \${2 + 3}\`; // 'Total: 5'

const html = \`
  <p>Line one</p>
  <p>Line two</p>
\`;`,
      },
      docs: { title: 'MDN: Template literals', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Template_literals' },
    },
  ],
};
