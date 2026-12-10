import type { Topic } from '../types';

export const jsCore: Topic = {
  slug: 'js-core',
  title: 'JavaScript: scope, closures, hoisting, this',
  blurb: 'How JavaScript decides what a variable or `this` refers to.',
  questions: [
    {
      id: 'js-scope-1',
      prompt: 'What is the difference between function scope and block scope?',
      options: [
        { text: '`var` is visible in the whole function; `let` and `const` only inside their nearest `{ }` block', why: 'Correct. `var` ignores blocks like `if` and `for`, while `let` and `const` stop existing at the closing brace.' },
        { text: '`let` and `const` are visible in the whole function; `var` only inside its nearest `{ }` block', why: 'This is reversed. `var` is the one that ignores blocks and belongs to the whole function.' },
        { text: 'Only loops create a block scope; `if` statements and plain `{ }` blocks share the function scope', why: 'Any `{ }` block creates a new scope for `let` and `const`, including `if` bodies and bare blocks.' },
        { text: 'They behave the same at runtime; block scope is a lint rule that only TypeScript enforces', why: 'Block scope is part of JavaScript itself. Reading a `let` outside its block throws a ReferenceError at runtime.' },
      ],
      answer: 0,
      explanation:
        'JavaScript has global, function and block scope. `var` only respects function boundaries, while `let` and `const` respect any `{ }` block (if, for, while, plain blocks). Accessing a variable that is not in scope throws a ReferenceError, which is different from a variable that exists but holds `undefined`.',
      example: {
        lang: 'js',
        code: `function demo() {
  if (true) {
    let a = 'block';
    var b = 'function';
  }
  console.log(b); // 'function'
  console.log(a); // ReferenceError: a is not defined
}`,
      },
      sayIt: 'I use const by default, let when I need to reassign, and avoid var because its function scoping causes surprises.',
      docs: { title: 'MDN: Scope', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Scope' },
    },
    {
      id: 'js-scope-2',
      prompt: 'What does "lexical scope" mean?',
      options: [
        { text: 'What a function can see is decided by where it is written in the source code', why: 'Correct. Scope is fixed at author time by the nesting of the code, not by the call site.' },
        { text: 'What a function can see is decided by where it is called from at runtime', why: 'That describes dynamic scope, which JavaScript does not use for variables. (Only `this` is call-site dependent.)' },
        { text: 'Variables are scoped to the file they are declared in', why: 'That is closer to module scope, which is one specific kind of scope, not the definition of lexical scope.' },
        { text: 'Only `let` and `const` follow scope rules', why: '`var` follows scope rules too, just with function scope instead of block scope.' },
      ],
      answer: 0,
      explanation:
        'Lexical (or static) scope means an inner function can read variables from the functions and blocks it is physically nested in. Because this is decided when the code is written, you can look at a function and know what it can access without running it. Lexical scope is the foundation that makes closures possible.',
      docs: { title: 'MDN: Closures and lexical scoping', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#lexical_scoping' },
    },
    {
      id: 'js-closure-1',
      prompt: 'What is a closure in JavaScript?',
      options: [
        { text: 'A function together with the variables of the scope it was created in, which it can keep using', why: 'Correct. The inner function keeps its outer variables alive, even after the outer function has returned.' },
        { text: 'A function that runs once and then frees all its local variables so they can be garbage collected', why: 'That describes an ordinary call where nothing keeps a reference. A closure is the opposite: its variables stay alive because a function still uses them.' },
        { text: 'A function that is wrapped in parentheses and called immediately, also known as an IIFE', why: 'An IIFE often creates a closure, but closures are not about how a function is called. Every function closes over the scope it was created in.' },
        { text: 'A way of locking an object so that no code can add, change or remove any of its properties', why: 'That is `Object.freeze`. A closure is about functions remembering variables, not about locking objects.' },
      ],
      answer: 0,
      explanation:
        'A closure is a function plus the scope it was created in. When `makeCounter` returns, its local variable `count` is not thrown away because the returned arrow function still references it. Each call to `makeCounter()` creates a fresh `count`, so two counters are independent. This is how JavaScript gives you private state without classes.',
      example: {
        lang: 'js',
        code: `function makeCounter() {
  let count = 0;
  return () => ++count;
}
const next = makeCounter();
next(); // 1
next(); // 2

const other = makeCounter();
other(); // 1 (its own count)`,
      },
      sayIt: 'A closure is a function plus the scope it was born in. It lets the function keep using outer variables after the outer function returned.',
      docs: { title: 'MDN: Closures', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures' },
    },
    {
      id: 'js-closure-2',
      prompt: 'A `for (var i …)` loop schedules a callback on each pass, and every callback logs the same number. Why does switching to `let` fix it?',
      options: [
        { text: 'With `var` every callback shares one `i`; `let` creates a fresh binding of `i` for each iteration', why: 'Correct. The callbacks run after the loop ends. With `var` they all read the one shared `i`, which by then holds its final value.' },
        { text: '`setTimeout` copies the value of `i` when it is scheduled, but only for variables declared with `let`', why: 'Callbacks never copy values; they read the variable when they run. The difference is how many variables exist.' },
        { text: '`var` variables are read-only inside callbacks, so the loop cannot update the value they see', why: '`var` variables are not read-only. The loop does update `i`, which is exactly why every callback sees the final value.' },
        { text: '`let` makes the loop wait for each callback to finish before it moves on to the next iteration', why: '`let` does not make anything wait. The loop finishes synchronously either way, and the callbacks still run later.' },
      ],
      answer: 0,
      explanation:
        'This is the classic closure pitfall. The callbacks run later, after the synchronous loop has finished. With `var` there is a single `i` for the whole function, so every callback closes over the same variable and logs its final value. `for (let ...)` creates a new `i` per iteration, and each callback captures its own.',
      example: {
        lang: 'js',
        code: `for (var i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0); // 3 3 3
}

for (let i = 0; i < 3; i++) {
  setTimeout(() => console.log(i), 0); // 0 1 2
}`,
      },
      docs: { title: 'MDN: Creating closures in loops', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Closures#creating_closures_in_loops_a_common_mistake' },
    },
    {
      id: 'js-closure-3',
      prompt: 'In React, what is a "stale closure"?',
      options: [
        { text: 'A handler or effect that captured an old value of state or props and keeps using it', why: 'Correct. The function closed over the values from the render it was created in, and those values never update inside it.' },
        { text: 'A closure that has already been garbage collected but is still referenced somewhere', why: 'A closure that can still be called cannot be garbage collected. "Stale" refers to outdated captured values.' },
        { text: 'A component that is not re-rendering because it is wrapped in `React.memo`', why: 'That is a memoization issue, not a closure issue, although the two can be related.' },
        { text: 'An effect that is missing its cleanup function, so it keeps running after unmount', why: 'Missing cleanup causes leaks and duplicate subscriptions, but that is a different bug.' },
      ],
      answer: 0,
      explanation:
        'Every render of a function component creates new functions that close over that render\'s state. If an effect with `[]` dependencies sets up an interval that reads `count`, it will forever see the `count` from the first render. Fixes: list the value in the dependency array, use the functional updater `setCount(c => c + 1)`, or keep the latest value in a ref.',
      example: {
        lang: 'tsx',
        code: `useEffect(() => {
  const id = setInterval(() => {
    setCount(c => c + 1); // functional form: always uses the latest value
  }, 1000);
  return () => clearInterval(id);
}, []);`,
      },
      docs: { title: 'React docs: Removing effect dependencies', url: 'https://react.dev/learn/removing-effect-dependencies' },
    },
    {
      id: 'js-hoist-1',
      prompt: 'What is hoisting in JavaScript?',
      options: [
        { text: 'Declarations are registered at the start of their scope, before any code in that scope runs', why: 'Correct. That is why a function declaration can be called above its line, and why reading a `var` early gives `undefined` instead of an error.' },
        { text: 'The engine moves every assignment to the top of the file, so values are ready before code runs', why: 'Only declarations are hoisted, not assignments. A `var` read before its line is `undefined`, not its value.' },
        { text: 'Variables declared inside a function are moved into the global scope so other code can use them', why: 'Hoisting never changes which scope a variable belongs to. It only affects when the variable exists within its own scope.' },
        { text: 'A bundler step that moves `import` statements to the top so modules load in the right order', why: '`import` declarations are hoisted too, but hoisting is a language rule for all declarations, not a build step.' },
      ],
      answer: 0,
      explanation:
        'Before code runs, JavaScript registers all declarations in a scope. For `var`, the variable is created and set to `undefined`. Function declarations are hoisted fully (you can call them before their line). `let` and `const` are hoisted too, but stay uninitialized until their line runs (the temporal dead zone).',
      example: {
        lang: 'js',
        code: `console.log(x); // undefined (declared and set to undefined)
var x = 5;

greet(); // works: function declarations are hoisted fully
function greet() { console.log('hi'); }

console.log(y); // ReferenceError (temporal dead zone)
let y = 1;`,
      },
      docs: { title: 'MDN: Hoisting', url: 'https://developer.mozilla.org/en-US/docs/Glossary/Hoisting' },
    },
    {
      id: 'js-hoist-2',
      prompt: 'What is the temporal dead zone (TDZ)?',
      options: [
        { text: 'The time between the start of a scope and a `let`/`const` declaration, when reading it throws', why: 'Correct. The variable exists (it is hoisted) but is unusable until its declaration runs.' },
        { text: 'The time that a `setTimeout` callback has to wait in the queue before it is allowed to run', why: 'That is just timer delay. The TDZ is about variable initialization.' },
        { text: 'The part of a `var` variable\'s life, before its declaration line, where it holds `undefined`', why: '`var` has no TDZ. It is readable (as `undefined`) from the very start of its scope.' },
        { text: 'Code placed after a `return` statement, which can never run and is removed by the engine', why: 'That is called unreachable or dead code, a different concept.' },
      ],
      answer: 0,
      explanation:
        '`let` and `const` are hoisted to the top of their block, but unlike `var` they are not initialized. Any read or write before the declaration line throws a ReferenceError. This is deliberate: it turns "used before defined" bugs into loud errors instead of silent `undefined` values.',
      example: {
        lang: 'js',
        code: `console.log(name); // ReferenceError: Cannot access 'name' before initialization
let name = 'Sam';`,
      },
      docs: { title: 'MDN: Temporal dead zone', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/let#temporal_dead_zone_tdz' },
    },
    {
      id: 'js-hoist-3',
      prompt: 'Which of these can be called on a line **before** it is written?',
      options: [
        { text: '`function greet() {}`', why: 'Function declarations are hoisted completely, body included.' },
        { text: '`const greet = () => {}`', why: 'This is a `const` holding a function. It is in the temporal dead zone until its line runs, so calling it early throws.' },
        { text: '`let greet = function () {}`', why: 'A function expression assigned to `let` follows `let` rules: unusable before its line.' },
        { text: '`var greet = () => {}`', why: '`greet` is hoisted as `undefined`, so calling it early throws "greet is not a function".' },
      ],
      answer: 0,
      explanation:
        'Only function **declarations** are fully hoisted. Anything assigned to a variable (arrow functions, function expressions) follows the rules of the variable keyword: `var` gives you `undefined`, `let`/`const` give you a TDZ ReferenceError.',
      docs: { title: 'MDN: Function declaration hoisting', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/function#hoisting' },
    },
    {
      id: 'js-this-1',
      prompt: 'What decides the value of `this` inside a regular (non-arrow) function?',
      options: [
        { text: 'How the function is called: the object before the dot, `new`, or `call`/`apply`/`bind`', why: 'Correct. The same function can get a different `this` each time, depending on the call site.' },
        { text: 'Where it is written in the source: always the object literal that contains the method', why: 'A method copied into a variable and called on its own loses its object, so where it was written cannot be the rule. Arrow functions are the ones that take `this` from their surroundings.' },
        { text: 'It is always the global object (`window` in browsers), unless the function is `async`', why: 'In strict mode and ES modules a plain call gives `undefined`, not the global object, and `async` has no effect on `this`.' },
        { text: 'The first argument passed to the function, the same way Python methods receive `self`', why: 'JavaScript does not pass `this` as a normal argument. Only `call`, `apply` and `bind` let you set it explicitly.' },
      ],
      answer: 0,
      explanation:
        '`this` is decided by **how** a function is called. `user.hello()` sets `this` to `user`. Copying the method into a variable and calling `fn()` is a plain call, so `this` is `undefined` in strict mode and ES modules. This is why passing `obj.method` as a callback often "loses" `this`. Fixes: `user.hello.bind(user)`, or wrap it: `() => user.hello()`.',
      example: {
        lang: 'js',
        code: `const user = {
  name: 'Sam',
  hello() { return this.name; },
};

user.hello(); // 'Sam' (this = user)

const fn = user.hello;
fn(); // TypeError in a module: this is undefined

const bound = user.hello.bind(user);
bound(); // 'Sam'`,
      },
      docs: { title: 'MDN: this', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/this' },
    },
    {
      id: 'js-this-2',
      prompt: 'Where does an arrow function get its `this` from?',
      options: [
        { text: 'From the surrounding code where the arrow function is defined', why: 'Correct. Arrow functions have no `this` of their own; they use the enclosing scope\'s `this` lexically.' },
        { text: 'From the object before the dot at the moment it is called', why: 'That is how regular functions behave. Arrow functions ignore the call site.' },
        { text: 'Always from the global object, such as `window` in a browser', why: 'Only if the arrow is defined at the top level of a non-module script. Inside a method, it uses the method\'s `this`.' },
        { text: 'From whatever value you pass to `.call()` or `.bind()`', why: '`call`, `apply` and `bind` cannot change an arrow function\'s `this`. They are ignored for that purpose.' },
      ],
      answer: 0,
      explanation:
        'Arrow functions inherit `this` from where they are written, which makes them ideal for callbacks inside methods (for example `setTimeout(() => this.save(), 100)` keeps the method\'s `this`). The flip side: do not use arrow functions as object methods when you need `this` to be the object.',
      docs: { title: 'MDN: Arrow functions', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Functions/Arrow_functions' },
    },
    {
      id: 'js-this-3',
      prompt: 'What is `this` inside a function called with `new Person()`?',
      options: [
        { text: 'A brand-new object that will be returned from the call', why: 'Correct. `new` creates an empty object linked to `Person.prototype`, binds it to `this`, and returns it.' },
        { text: 'The `Person` function itself, so properties go on the class', why: 'The function is the constructor, but `this` is the new instance being built.' },
        { text: '`undefined`, because `new` calls functions in strict mode', why: 'That is a plain call in strict mode. `new` specifically sets `this` to a new object.' },
        { text: 'The global object, so the properties become global variables', why: 'Only a sloppy-mode plain call does that. `new` always creates a fresh object.' },
      ],
      answer: 0,
      explanation:
        'The four `this` rules, in order of priority: `new` binding (new object), explicit binding (`call`/`apply`/`bind`), implicit binding (`obj.method()`), and default binding (`undefined` in strict mode). Arrow functions skip all of these and use the enclosing `this`.',
      docs: { title: 'MDN: new', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Operators/new' },
    },
    {
      id: 'js-this-4',
      prompt: 'What is the difference between `fn.call(obj, a, b)`, `fn.apply(obj, [a, b])` and `fn.bind(obj)`?',
      options: [
        { text: '`call` and `apply` invoke right away (args listed vs. an array); `bind` returns a new bound function', why: 'Correct. A handy memory trick: Apply takes an Array, Call takes Commas.' },
        { text: 'They are three names for exactly the same thing, kept for compatibility with old code', why: 'They all set `this`, but `bind` does not call the function, and `apply` takes an array of arguments.' },
        { text: '`bind` invokes the function right away, while `call` and `apply` return new functions to call later', why: 'This is backwards. `bind` is the one that returns a function for later.' },
        { text: 'Only `call` works with arrow functions; `apply` and `bind` throw an error for them', why: 'None of them can change an arrow function\'s `this`.' },
      ],
      answer: 0,
      explanation:
        '`bind` is useful when passing a method as a callback so it keeps its object, for example `button.addEventListener("click", this.handle.bind(this))`. In old React class components you had to bind handlers in the constructor (or use arrow class fields) for exactly this reason.',
      docs: { title: 'MDN: Function.prototype.bind()', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Function/bind' },
    },
    {
      id: 'js-scope-3',
      prompt: 'Which statement about `const` is true?',
      snippet: {
        lang: 'js',
        code: `const user = { name: 'Sam' };
user.name = 'Alex';`,
      },
      options: [
        { text: 'The code works: `const` prevents reassigning the variable, not changing the object it points to', why: 'Correct. `const` locks the binding, not the value. Objects and arrays stay mutable.' },
        { text: 'The code throws, because objects declared with `const` are frozen and cannot be changed', why: '`const` does not freeze. Use `Object.freeze(user)` if you want shallow immutability.' },
        { text: '`const` is function-scoped like `var`, so the variable is visible in the whole function', why: '`const` is block-scoped, exactly like `let`.' },
        { text: 'A `const` can be declared without an initial value and then assigned exactly once later', why: '`const x;` is a SyntaxError. A `const` must be initialized on the same line.' },
      ],
      answer: 0,
      explanation:
        '`const` means "this name will always point to the same value". For primitives that makes it effectively immutable. For objects, the reference is fixed but the contents can change. `user = {}` would throw a TypeError, while `user.name = "Alex"` is fine.',
      docs: { title: 'MDN: const', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/const' },
    },
    {
      id: 'js-proto-1',
      prompt: 'What is a JavaScript `class` under the hood?',
      options: [
        { text: 'Cleaner syntax over prototype-based inheritance', why: 'Correct. Methods live on the prototype object, and instances look them up through the prototype chain.' },
        { text: 'A completely separate class system copied from Java', why: 'JavaScript classes look similar but still use prototypes. No classical class system was added.' },
        { text: 'A TypeScript-only feature that is removed at build time', why: 'Classes are part of JavaScript since ES2015 and run natively.' },
        { text: 'A way to create objects without prototypes', why: 'Class instances always have a prototype: `Object.getPrototypeOf(instance) === MyClass.prototype`.' },
      ],
      answer: 0,
      explanation:
        'When you read a property on an object and it is not there, JavaScript looks at the object\'s prototype, then that prototype\'s prototype, up to `Object.prototype`. That is the prototype chain. `class` and `extends` set up these links for you with friendlier syntax, plus features like `super`, private `#fields` and static members.',
      docs: { title: 'MDN: Inheritance and the prototype chain', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Inheritance_and_the_prototype_chain' },
    },
  ],
};
