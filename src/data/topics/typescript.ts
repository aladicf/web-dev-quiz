import type { Topic } from '../types';

export const typescript: Topic = {
  slug: 'typescript',
  title: 'TypeScript',
  blurb: 'Types vs interfaces, unions, generics, narrowing, utility types and typing React.',
  questions: [
    {
      id: 'ts-why-1',
      prompt: 'What happens to TypeScript types when the code is built for the browser?',
      options: [
        { text: 'They are erased; the browser runs plain JavaScript', why: 'Correct. Type checking happens before runtime, and types add zero bytes to the shipped code.' },
        { text: 'They are shipped and checked by the browser at runtime', why: 'Browsers do not understand TypeScript types and nothing checks them at runtime.' },
        { text: 'They are converted into runtime validation code', why: 'TypeScript does not generate validation. You need a library like Zod for runtime checks.' },
        { text: 'They make the bundle bigger but faster', why: 'Types are removed, so they have no effect on bundle size or speed.' },
      ],
      answer: 0,
      explanation:
        'Because types disappear at runtime, data from the outside world (API responses, form input, localStorage, URL params) is not actually checked by TypeScript. Validate untrusted data with a schema library such as Zod, which can also infer the TypeScript type from the schema, so you write the shape only once.',
      sayIt: 'TypeScript moves a whole class of bugs from runtime to the editor, and makes the code self-documenting.',
      docs: { title: 'TypeScript handbook: Erased types', url: 'https://www.typescriptlang.org/docs/handbook/2/basic-types.html#erased-types' },
    },
    {
      id: 'ts-type-interface-1',
      prompt: 'Which of these can a `type` alias express but an `interface` cannot?',
      options: [
        { text: 'A union of string literals, like `\'idle\' | \'loading\' | \'error\'`', why: 'Correct. Interfaces only describe object shapes; unions, primitives, tuples and mapped types need `type`.' },
        { text: 'An object shape with some optional properties, like `name?: string`', why: 'Both `type` and `interface` can describe objects with optional (`?`) properties.' },
        { text: 'Extending another object shape with extra properties added on', why: 'Interfaces extend with `extends`; types combine with `&`. Both can do it.' },
        { text: 'Methods on an object, like `save(): Promise<void>` on a model', why: 'Both can describe methods.' },
      ],
      answer: 0,
      explanation:
        'For everyday object shapes `type` and `interface` are interchangeable. Differences: interfaces can be re-opened (declaration merging) and extended with `extends`; types can express unions, intersections, primitives, tuples and mapped/conditional types. A common convention is `interface` for object shapes and `type` for everything else, but team consistency matters more than the choice.',
      docs: { title: 'TypeScript handbook: Type aliases vs interfaces', url: 'https://www.typescriptlang.org/docs/handbook/2/everyday-types.html#differences-between-type-aliases-and-interfaces' },
    },
    {
      id: 'ts-type-interface-2',
      prompt: 'What does declaring the same `interface` name twice do?',
      snippet: {
        lang: 'ts',
        code: `interface User { id: number }
interface User { name: string }`,
      },
      options: [
        { text: 'The declarations merge: `User` has both `id` and `name`', why: 'Correct. This is declaration merging, unique to interfaces.' },
        { text: 'It is a compile error: duplicate identifier', why: 'That is what happens with two `type User = ...` declarations, not with interfaces.' },
        { text: 'The second one replaces the first', why: 'Interfaces combine; they do not override each other.' },
        { text: 'TypeScript keeps whichever of the two was declared first', why: 'Both declarations apply; their members are combined.' },
      ],
      answer: 0,
      explanation:
        'Declaration merging is mainly used to augment library types, for example adding a property to `Window` or to a framework\'s config interface. In your own code it can be surprising, which is one reason some teams prefer `type` for app code.',
      docs: { title: 'TypeScript handbook: Declaration merging', url: 'https://www.typescriptlang.org/docs/handbook/declaration-merging.html' },
    },
    {
      id: 'ts-union-1',
      prompt: 'Inside the `if`, why can you safely access `r.data`?',
      snippet: {
        lang: 'ts',
        code: `type Result =
  | { status: 'success'; data: string[] }
  | { status: 'error'; message: string };

function show(r: Result) {
  if (r.status === 'success') {
    return r.data;
  }
  return r.message;
}`,
      },
      options: [
        { text: 'The shared `status` field is a discriminant, so TypeScript narrows `r` to the success variant', why: 'Correct. This pattern is called a discriminated (or tagged) union.' },
        { text: 'Because `data` exists on both variants of the union, so it is always safe to access', why: '`data` only exists on the success variant. Accessing it without the check is a type error.' },
        { text: 'TypeScript does not check it at all here; the access is only safe by luck at runtime', why: 'TypeScript does check it, and would error on `r.data` outside the `if`.' },
        { text: 'Because `Result` is an intersection type, so it has the fields of both variants at once', why: 'The `|` makes it a union: the value is one variant or the other, not both.' },
      ],
      answer: 0,
      explanation:
        'Discriminated unions are perfect for state that has distinct modes (loading/success/error, or component variants). They make impossible states impossible: you cannot have `data` and `message` at the same time. Add a `default` branch with a `never` check to get a compile error if a new variant is added and not handled.',
      example: {
        lang: 'ts',
        code: `function assertNever(x: never): never {
  throw new Error('Unhandled: ' + JSON.stringify(x));
}
switch (r.status) {
  case 'success': return r.data;
  case 'error': return r.message;
  default: return assertNever(r); // errors at compile time if a case is missing
}`,
      },
      docs: { title: 'TypeScript handbook: Discriminated unions', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#discriminated-unions' },
    },
    {
      id: 'ts-intersection-1',
      prompt: 'What does `type Admin = User & { permissions: string[] }` mean?',
      options: [
        { text: 'An `Admin` has all properties of `User` **and** a `permissions` array', why: 'Correct. `&` is an intersection: the value must satisfy both types.' },
        { text: 'An `Admin` is either a `User` or an object that has permissions', why: 'That would be a union, written with `|`.' },
        { text: 'An `Admin` has only the properties shared by both', why: 'An intersection of object types combines their properties; it does not keep only the common ones.' },
        { text: 'It is a syntax error; use `extends` instead', why: '`&` is valid for combining types. `extends` is the interface equivalent.' },
      ],
      answer: 0,
      explanation:
        'Union (`A | B`) = one of several types; you can only use what they have in common until you narrow. Intersection (`A & B`) = all properties of both. A handy mental model: a union widens the set of allowed values; an intersection narrows it to values that satisfy every part.',
      docs: { title: 'TypeScript handbook: Intersection types', url: 'https://www.typescriptlang.org/docs/handbook/2/objects.html#intersection-types' },
    },
    {
      id: 'ts-generics-1',
      prompt: 'What are generics in TypeScript for?',
      options: [
        { text: 'Writing code that works with many types while keeping track of which type was passed in', why: 'Correct. A generic function or type takes a type parameter, so the result stays precisely typed.' },
        { text: 'Turning off type checking for a function so it accepts and returns values of any type', why: 'That is `any`, which throws the type away. Generics keep it.' },
        { text: 'Creating a value at runtime that tells you which type a variable has, like a type registry', why: 'Types, including generics, are erased at build time. Nothing about them exists at runtime.' },
        { text: 'Letting a class extend several parent classes at once, which JavaScript does not allow', why: 'That is multiple inheritance, which is unrelated. Generics are type parameters.' },
      ],
      answer: 0,
      explanation:
        'Generics are type parameters: "a function that works for any type while remembering which one". You use them constantly in React: `useState<User | null>(null)`, `useRef<HTMLInputElement>(null)`, `Promise<User>`, `Array<number>`. You can also constrain them, for example `<T extends { id: string }>` to require an `id`.',
      example: {
        lang: 'ts',
        code: `function first<T>(items: T[]): T | undefined {
  return items[0];
}
first(['a', 'b']); // type: string | undefined
first([1, 2]);     // type: number | undefined

interface ApiResponse<T> { data: T; error?: string }
const res: ApiResponse<User[]> = await getUsers();`,
      },
      docs: { title: 'TypeScript handbook: Generics', url: 'https://www.typescriptlang.org/docs/handbook/2/generics.html' },
    },
    {
      id: 'ts-unknown-1',
      prompt: 'Why is `unknown` safer than `any`?',
      options: [
        { text: '`unknown` makes you check the type before using the value; `any` turns checking off', why: 'Correct. With `unknown`, `value.toUpperCase()` is an error until you narrow it.' },
        { text: '`unknown` is checked at runtime by TypeScript, so wrong values throw an error early', why: 'Neither is checked at runtime. The difference is purely at compile time.' },
        { text: '`unknown` can only hold primitive values, so objects with surprise fields are blocked', why: '`unknown` can hold anything, just like `any`.' },
        { text: 'There is no difference; they are aliases, and `unknown` is just the newer name', why: 'They behave very differently. `any` lets you do anything; `unknown` lets you do nothing until narrowed.' },
      ],
      answer: 0,
      explanation:
        '`any` spreads silently: anything you derive from it is also `any`, and you lose type safety across the codebase. `unknown` is the right type for API responses, `JSON.parse` results and caught errors (`catch (err: unknown)`). Narrow it with `typeof`, `instanceof`, `in`, or a schema validator before use.',
      docs: { title: 'TypeScript handbook: unknown', url: 'https://www.typescriptlang.org/docs/handbook/2/functions.html#unknown' },
    },
    {
      id: 'ts-never-1',
      prompt: 'What is the `never` type used for?',
      options: [
        { text: 'Values that can never occur, for example in exhaustive checks or functions that always throw', why: 'Correct. Nothing can be assigned to `never`, which is what makes exhaustive switch checks work.' },
        { text: 'Variables that are never reassigned after they are declared, like a stricter `const`', why: 'That is `const` (or `readonly`), not `never`.' },
        { text: 'Functions that return nothing useful, such as event handlers or logging helpers', why: 'That is `void`. A `never` function never returns at all (it throws or loops forever).' },
        { text: 'Optional properties that might be missing from an object, instead of using `?`', why: 'Optional properties use `?` and become `T | undefined`.' },
      ],
      answer: 0,
      explanation:
        'In a `switch` over a union, after handling every case the remaining type is `never`. Passing it to a function that accepts `never` compiles only if all cases are handled. Add a new variant later, and the compiler points you to every switch that needs updating.',
      docs: { title: 'TypeScript handbook: The never type', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#the-never-type' },
    },
    {
      id: 'ts-narrowing-1',
      prompt: 'Which of these does **not** narrow a type in TypeScript?',
      options: [
        { text: '`const u = value as User`', why: 'Correct choice. `as` is a type assertion: it tells the compiler to trust you, without checking anything.' },
        { text: "`if (typeof value === 'string')`", why: 'This is a narrowing check; inside the `if`, `value` is a `string`.' },
        { text: '`if (value instanceof Date)`', why: 'This narrows `value` to `Date` inside the block.' },
        { text: "`if ('email' in value)`", why: 'The `in` operator narrows to the union members that have an `email` property.' },
      ],
      answer: 0,
      explanation:
        'Narrowing comes from real runtime checks the compiler understands: `typeof`, `instanceof`, `in`, equality checks, truthiness, discriminated unions and custom type guards (`function isUser(x: unknown): x is User`). Assertions (`as`) and the non-null operator (`!`) silence the compiler without making the code safer, so use them only when you are certain.',
      docs: { title: 'TypeScript handbook: Narrowing', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html' },
    },
    {
      id: 'ts-guard-1',
      prompt: 'What does the return type `x is User` do here?',
      snippet: {
        lang: 'ts',
        code: `function isUser(x: unknown): x is User {
  return typeof x === 'object' && x !== null && 'id' in x;
}`,
      },
      options: [
        { text: 'It makes this a type guard: when it returns `true`, TypeScript narrows `x` to `User` where it is called', why: 'Correct. This is a user-defined type guard.' },
        { text: 'It converts `x` into a `User` object at runtime, filling in any missing fields with default values', why: 'It does not change the value at all; it only informs the type checker.' },
        { text: 'It makes TypeScript verify at runtime that `x` matches every field of the `User` type', why: 'TypeScript trusts your implementation. If the check is incomplete, the guard can lie.' },
        { text: 'It is exactly the same as returning `boolean`, and only serves as documentation', why: 'At runtime yes, but at compile time it also narrows the argument in the caller.' },
      ],
      answer: 0,
      explanation:
        'Type guards let you put a reusable runtime check behind a nice API: `if (isUser(data)) { data.id }`. Be careful: the compiler believes whatever your function returns, so an incomplete check produces wrong types. Schema validators generate reliable guards for you.',
      docs: { title: 'TypeScript handbook: Type predicates', url: 'https://www.typescriptlang.org/docs/handbook/2/narrowing.html#using-type-predicates' },
    },
    {
      id: 'ts-utility-1',
      prompt: 'You are typing the payload for an "edit profile" form where any subset of `User` fields can be sent. Which utility type fits?',
      options: [
        { text: '`Partial<User>`', why: 'Correct. It makes every property optional.' },
        { text: '`Required<User>`', why: 'That makes all properties mandatory, the opposite of what you need.' },
        { text: '`Readonly<User>`', why: 'That prevents reassignment of properties; it does not make them optional.' },
        { text: '`Record<User, string>`', why: '`Record<K, V>` builds an object type with keys K and values V. It is not for optional fields.' },
      ],
      answer: 0,
      explanation:
        'Common utility types: `Partial<T>` (all optional), `Required<T>` (all required), `Pick<T, \'a\' | \'b\'>` (only those keys), `Omit<T, \'a\'>` (all except), `Readonly<T>`, `Record<string, number>` (object with string keys and number values), `ReturnType<typeof fn>`. Deriving types from existing ones keeps them in sync when the original changes.',
      docs: { title: 'TypeScript handbook: Partial<Type>', url: 'https://www.typescriptlang.org/docs/handbook/utility-types.html#partialtype' },
    },
    {
      id: 'ts-utility-2',
      prompt: 'What is `Omit<User, \'password\'>` for `interface User { id: number; name: string; password: string }`?',
      options: [
        { text: '`{ id: number; name: string }`', why: 'Correct. `Omit` keeps every key except the listed ones.' },
        { text: '`{ password: string }`', why: 'That would be `Pick<User, \'password\'>`.' },
        { text: '`{ id?: number; name?: string; password?: string }`', why: 'That is `Partial<User>`.' },
        { text: '`User` with `password` set to `never`', why: '`Omit` removes the key entirely rather than changing its type.' },
      ],
      answer: 0,
      explanation:
        'A typical use is a public-facing type derived from an internal one, such as `type PublicUser = Omit<User, \'password\'>`. If someone adds a field to `User`, the derived type updates automatically.',
      docs: { title: 'TypeScript handbook: Omit<Type, Keys>', url: 'https://www.typescriptlang.org/docs/handbook/utility-types.html#omittype-keys' },
    },
    {
      id: 'ts-react-1',
      prompt: 'What is the correct type for an input\'s `onChange` handler in React?',
      options: [
        { text: '`(e: React.ChangeEvent<HTMLInputElement>) => void`', why: 'Correct. Then `e.target.value` is typed as `string`.' },
        { text: '`(e: Event) => void`', why: 'React passes its own synthetic event type, and a plain `Event` has no typed `target.value`.' },
        { text: '`(e: React.MouseEvent<HTMLInputElement>) => void`', why: 'Mouse events are for clicks and pointer actions, not value changes.' },
        { text: '`(e: string) => void`', why: 'React passes an event object, not the value directly.' },
      ],
      answer: 0,
      explanation:
        'Common React event types: `React.ChangeEvent<HTMLInputElement>`, `React.FormEvent<HTMLFormElement>`, `React.MouseEvent<HTMLButtonElement>`, `React.KeyboardEvent`. A shortcut: write the handler inline once and hover over `e` in the editor to see the type.',
      docs: { title: 'React docs: Typing DOM events', url: 'https://react.dev/learn/typescript#typing-dom-events' },
    },
    {
      id: 'ts-react-2',
      prompt: 'Which `useState` call needs an explicit type argument?',
      options: [
        { text: '`useState(null)` for a user that loads later', why: 'Correct. TypeScript would infer the type `null` forever. Write `useState<User | null>(null)`.' },
        { text: '`useState(0)` for a counter that starts at zero', why: 'TypeScript infers `number` from the initial value.' },
        { text: '`useState(\'\')` for a search box that starts empty', why: 'TypeScript infers `string`.' },
        { text: '`useState(false)` for whether a menu is open', why: 'TypeScript infers `boolean`.' },
      ],
      answer: 0,
      explanation:
        'Let inference work whenever the initial value represents the full type. Add a type argument when starting with an empty or placeholder value: `null`, `[]` (which infers `never[]`), or `{}`. Same idea for refs: `useRef<HTMLInputElement>(null)`.',
      docs: { title: 'React docs: Typing useState', url: 'https://react.dev/learn/typescript#typing-usestate' },
    },
    {
      id: 'ts-react-3',
      prompt: 'You want a `Button` component that accepts every native `<button>` prop plus a `variant`. What is the cleanest way to type its props?',
      options: [
        { text: '`type Props = React.ComponentProps<\'button\'> & { variant?: \'primary\' | \'secondary\' }`', why: 'Correct. You reuse all native attributes (onClick, disabled, type, aria-*) and add your own.' },
        { text: 'An interface that lists every native `<button>` attribute by hand, plus `variant`', why: 'That is a lot of work, easy to get wrong, and goes stale.' },
        { text: '`type Props = any`, so that any native prop or `variant` can be passed in', why: 'You lose autocomplete and type checking, which defeats the purpose.' },
        { text: '`type Props = HTMLButtonElement & { variant: string }`, the DOM element type', why: 'That is the DOM element type (with methods like `focus()`), not the props the JSX element accepts.' },
      ],
      answer: 0,
      explanation:
        'Spread the rest of the props onto the native element so consumers can pass `aria-label`, `type="submit"`, `disabled` and so on. Use `React.ReactNode` for anything renderable such as `children`. Literal unions for `variant` give autocomplete and catch typos.',
      example: {
        lang: 'tsx',
        code: `type ButtonProps = React.ComponentProps<'button'> & {
  variant?: 'primary' | 'secondary';
};

function Button({ variant = 'primary', className, ...rest }: ButtonProps) {
  return <button className={\`btn btn-\${variant} \${className ?? ''}\`} {...rest} />;
}`,
      },
      docs: { title: 'React docs: Using TypeScript', url: 'https://react.dev/learn/typescript#typescript-with-react-components' },
    },
    {
      id: 'ts-strict-1',
      prompt: 'What does `"strict": true` in `tsconfig.json` mainly give you?',
      options: [
        { text: 'A bundle of stricter checks, including `strictNullChecks` and `noImplicitAny`', why: 'Correct. It is the recommended setting for any new project.' },
        { text: 'Runtime type checking in the browser, so wrong values throw errors early', why: 'No tsconfig option adds runtime checks.' },
        { text: 'JavaScript strict mode only, the same as adding `\'use strict\'` to each file', why: 'It does emit `"use strict"` as part of `alwaysStrict`, but the main value is the type-checking flags.' },
        { text: 'Faster compilation, because TypeScript can skip checking some of the files', why: 'Strictness is about correctness, not speed.' },
      ],
      answer: 0,
      explanation:
        'With `strictNullChecks`, `null` and `undefined` are separate types, so TypeScript forces you to handle "might be missing" cases, which eliminates a huge class of "cannot read property of undefined" bugs. `noImplicitAny` stops variables from silently becoming `any`.',
      docs: { title: 'TSConfig reference: strict', url: 'https://www.typescriptlang.org/tsconfig/#strict' },
    },
  ],
};
