import type { Topic } from '../types';

export const htmlCss: Topic = {
  slug: 'html-css',
  title: 'HTML, CSS and design implementation',
  blurb: 'Semantic HTML, box model, Flexbox vs Grid, responsive design, specificity, Figma to code, animation.',
  questions: [
    {
      id: 'html-semantic-1',
      prompt: 'Clicking an element opens a modal. Which element should it be?',
      options: [
        { text: '`<button type="button">`', why: 'Correct. Buttons are for actions; they are focusable and work with Enter and Space for free.' },
        { text: '`<a href="#">`', why: 'Links are for navigation to a URL. Using them for actions confuses screen reader users and adds `#` to the URL.' },
        { text: '`<div onclick="...">`', why: 'A div is not focusable or keyboard-operable and has no role, so keyboard and screen reader users cannot use it.' },
        { text: '`<span role="link">`', why: 'Wrong role (it is an action, not a link) and still needs manual keyboard handling.' },
      ],
      answer: 0,
      explanation:
        'The simple rule: `<button>` does something, `<a href>` goes somewhere. Native elements come with a role, focusability and keyboard behavior. Recreating that on a `div` takes `role`, `tabindex`, key handlers and focus styles, and is easy to get wrong.',
      docs: { title: 'MDN: The button element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/button' },
    },
    {
      id: 'html-semantic-2',
      prompt: 'Which is the best structure for a page\'s headings?',
      options: [
        { text: 'One `h1`, then `h2` for sections and `h3` for subsections, in order', why: 'Correct. A logical outline helps screen reader users navigate and helps SEO.' },
        { text: 'Pick heading levels based on the font size you want', why: 'Headings describe structure, not appearance. Style with CSS classes instead.' },
        { text: 'Use `h1` for every section title', why: 'Many `h1`s flatten the outline and make navigation harder.' },
        { text: 'Skip from `h1` straight to `h4` when the design needs small text', why: 'Skipping levels breaks the outline. Use the right level and change its size with CSS.' },
      ],
      answer: 0,
      explanation:
        'Screen reader users often jump between headings to scan a page, like sighted users skim. Also use landmarks: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`. Semantic HTML improves accessibility, SEO and built-in keyboard behavior, with less code than a pile of divs.',
      docs: { title: 'MDN: Heading elements', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/Heading_Elements' },
    },
    {
      id: 'css-box-1',
      prompt: 'How does `box-sizing: border-box` change the way an element\'s `width` is calculated?',
      options: [
        { text: '`width` includes padding and border, so the element is exactly as wide as the value you set', why: 'Correct. Padding and border are taken from inside the width instead of being added on top.' },
        { text: '`width` includes the margin too, so all the space the element takes up matches your value', why: 'Margin is always outside the width, with either `box-sizing` value.' },
        { text: '`width` covers only the content, and padding and border are added on top of your value', why: 'That is `content-box`, the default that `border-box` replaces.' },
        { text: 'The width stays the same; it only decides whether the border is drawn over the background', why: 'It does change the width calculation. Painting the background under the border is controlled by `background-clip`.' },
      ],
      answer: 0,
      explanation:
        'The box model, from inside out: content, padding, border, margin. Most projects set `*, *::before, *::after { box-sizing: border-box; }` globally because it makes sizes predictable. Margin is always outside the width.',
      example: {
        lang: 'css',
        code: `.card {
  box-sizing: border-box;
  width: 300px;
  padding: 20px;
  border: 5px solid;
}
/* Rendered width: 300px (content area: 250px).
   With content-box it would be 350px. */`,
      },
      docs: { title: 'MDN: box-sizing', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/box-sizing' },
    },
    {
      id: 'css-margin-1',
      prompt: 'What is margin collapsing in CSS?',
      options: [
        { text: 'When the vertical margins of adjacent blocks meet, only the larger one is used, not their sum', why: 'Correct. A 30px bottom margin next to a 20px top margin leaves 30px of space, not 50px.' },
        { text: 'When the horizontal margins of inline elements meet, they cancel out and the gap becomes zero', why: 'Collapsing applies to vertical margins in block layout, and the larger margin wins instead of both disappearing.' },
        { text: 'When children of a flex or grid container have margins, they merge into one shared gap', why: 'Margins never collapse inside flex or grid containers. That is one reason `gap` is so predictable.' },
        { text: 'When a margin is too large for the screen, the browser shrinks it so the element still fits', why: 'Browsers do not shrink margins to fit. Content simply overflows.' },
      ],
      answer: 0,
      explanation:
        'Margin collapsing only happens with vertical margins in normal block layout. It does not happen inside flex or grid containers. This is one reason many developers prefer `gap` on a flex/grid parent for spacing between children: it is predictable and never collapses.',
      example: {
        lang: 'css',
        code: `.first  { margin-bottom: 30px; }
.second { margin-top: 20px; }
/* Space between them: 30px, not 50px */`,
      },
      docs: { title: 'MDN: Mastering margin collapsing', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Box_model/Margin_collapsing' },
    },
    {
      id: 'css-flex-grid-1',
      prompt: 'You are building a gallery of cards that must line up in rows **and** columns and wrap responsively. Which fits best?',
      options: [
        { text: 'CSS Grid', why: 'Correct. Grid is two-dimensional and aligns items in both rows and columns.' },
        { text: 'Flexbox', why: 'Flexbox is one-dimensional. Wrapped flex rows do not align columns with each other.' },
        { text: 'Floats', why: 'Floats are an old layout hack; Grid and Flexbox replaced them.' },
        { text: 'Absolute positioning', why: 'Absolutely positioned items are removed from flow and do not reflow responsively.' },
      ],
      answer: 0,
      explanation:
        'Flexbox is content-driven and one-dimensional: navbars, button groups, centering, the inside of a card. Grid is layout-driven and two-dimensional: page layouts and card grids. They combine well: Grid for page structure, Flexbox for components inside it.',
      example: {
        lang: 'css',
        code: `.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
  gap: 1.5rem;
}`,
      },
      docs: { title: 'MDN: Grid and other layout methods', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Grid_layout/Relationship_with_other_layout_methods' },
    },
    {
      id: 'css-flex-1',
      prompt: 'Which CSS puts a logo on the left and nav links on the right, vertically centered?',
      options: [
        { text: '`display: flex; justify-content: space-between; align-items: center;`', why: 'Correct. `justify-content` works on the main axis (horizontal); `align-items` on the cross axis (vertical).' },
        { text: '`display: flex; align-items: space-between; justify-content: center;`', why: 'The axes are swapped, and `space-between` is not a valid `align-items` value.' },
        { text: '`display: block; text-align: justify;`', why: 'Text alignment does not lay out block children like this.' },
        { text: '`display: grid; place-items: center;`', why: 'That centers both items in the middle instead of pushing them apart.' },
      ],
      answer: 0,
      explanation:
        'In a row flex container, `justify-content` distributes items horizontally and `align-items` aligns them vertically. If `flex-direction: column`, the axes swap. Use `gap` for spacing between items. To center a single thing, `display: grid; place-items: center` is a neat one-liner.',
      docs: { title: 'MDN: Flexbox', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Flexbox' },
    },
    {
      id: 'css-mobile-first-1',
      prompt: 'What does mobile-first CSS look like?',
      options: [
        { text: 'Base styles for small screens, then `@media (min-width: ...)` to enhance for larger screens', why: 'Correct. You add complexity as space grows.' },
        { text: 'Base styles for desktop, then `@media (max-width: ...)` to undo things on mobile', why: 'That is desktop-first. It usually means more overrides.' },
        { text: 'A separate mobile website on a subdomain', why: 'That is the old m-dot approach; responsive design replaced it.' },
        { text: 'Only testing on mobile devices', why: 'Mobile-first is about how CSS is written, not where you test.' },
      ],
      answer: 0,
      explanation:
        'Mobile-first forces you to prioritize content and usually produces simpler CSS. Pick breakpoints where the content breaks, not by device names. Also: include the viewport meta tag, use `max-width: 100%` on images, fluid type with `clamp()`, comfortable touch targets (around 44px), and `dvh` instead of `vh` for full-height mobile sections.',
      example: {
        lang: 'css',
        code: `.card { padding: 1rem; }
@media (min-width: 48rem) { .card { padding: 2rem; } }

h1 { font-size: clamp(2rem, 5vw, 3.5rem); }`,
      },
      docs: { title: 'MDN: Responsive design', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/CSS_layout/Responsive_Design' },
    },
    {
      id: 'css-container-1',
      prompt: 'A card component should switch to a horizontal layout when **its own container** is wide, regardless of the screen width. What do you use?',
      options: [
        { text: 'Container queries (`container-type` + `@container`)', why: 'Correct. They respond to the size of a parent container, not the viewport.' },
        { text: 'Media queries based on the width of the viewport', why: 'Media queries only know the viewport size. The same card in a narrow sidebar would get the wrong layout.' },
        { text: 'JavaScript checks of `window.innerWidth` on resize', why: 'That is the viewport again, and it is more code than CSS.' },
        { text: '`@supports` rules that check the container\'s width', why: '`@supports` checks whether the browser supports a feature, not sizes.' },
      ],
      answer: 0,
      explanation:
        'Container queries make components truly reusable: the same card can sit in a wide main column or a narrow sidebar and adapt correctly in both.',
      example: {
        lang: 'css',
        code: `.card-wrapper { container-type: inline-size; }

@container (min-width: 30rem) {
  .card { display: grid; grid-template-columns: 10rem 1fr; }
}`,
      },
      docs: { title: 'MDN: Container queries', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries' },
    },
    {
      id: 'css-units-1',
      prompt: 'Why use `rem` instead of `px` for font sizes?',
      options: [
        { text: '`rem` scales with the root font size, so it respects the user\'s browser font settings', why: 'Correct. Users who increase their default font size get bigger text.' },
        { text: '`rem` renders faster than `px`, because the browser does not need to convert it', why: 'There is no meaningful performance difference between units.' },
        { text: '`px` is deprecated in modern CSS and may stop working in future browser versions', why: '`px` is still fine for things like hairline borders.' },
        { text: '`rem` is relative to the parent element\'s font size, so nested text scales nicely', why: 'That is `em`. `rem` = "root em", relative to the `<html>` font size.' },
      ],
      answer: 0,
      explanation:
        'Unit guide: `rem` for font sizes and spacing, `em` for things that should scale with the local font (like padding in a button), `px` for borders, `%`/`fr`/`vw` for flexible layout, `clamp()` for fluid sizes, `ch` for readable line lengths (for example `max-width: 65ch`).',
      docs: { title: 'MDN: CSS values and units', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics/Values_and_units' },
    },
    {
      id: 'css-specificity-1',
      prompt: 'What is CSS specificity?',
      options: [
        { text: 'The weight of a selector, which decides the winner when several rules set one property', why: 'Correct. IDs outweigh classes, which outweigh element selectors.' },
        { text: 'The order of rules in the stylesheet, where the last rule always wins any conflict', why: 'Source order only breaks ties between selectors with equal specificity.' },
        { text: 'How many elements a selector matches; rules that match fewer elements take priority', why: 'The number of matched elements does not matter. What counts is the kind of selectors used.' },
        { text: 'A browser setting that picks between the author\'s styles and the user\'s own styles', why: 'That is the cascade origin. Specificity compares selectors within the same origin.' },
      ],
      answer: 0,
      explanation:
        'Specificity from strongest to weakest: inline styles, IDs, classes/attributes/pseudo-classes (`.btn`, `[type=text]`, `:hover`), elements (`p`, `div`). If specificity ties, the later rule wins. Best practice: avoid styling with IDs and `!important`; keep selectors flat and class-based so they are easy to override.',
      example: {
        lang: 'html',
        code: `<style>
  #intro { color: blue; } /* ID: wins */
  .lead { color: green; } /* class */
  p { color: red; }       /* element */
</style>
<p id="intro" class="lead">Hello</p> <!-- blue -->`,
      },
      docs: { title: 'MDN: Specificity', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity' },
    },
    {
      id: 'css-specificity-2',
      prompt: 'Why should you avoid selectors like `main .wrapper div h2.title`?',
      options: [
        { text: 'They are very specific and tied to the HTML structure, so they are hard to override and break easily', why: 'Correct. Flat class selectors like `.card-title` are easier to maintain.' },
        { text: 'Browsers do not support descendant selectors that are more than two levels deep', why: 'They are fully supported. The issue is maintainability.' },
        { text: 'They are invalid CSS, so the browser skips the whole rule, along with every declaration inside it', why: 'The selector is valid; it is just fragile.' },
        { text: 'They make the stylesheet heavier to download than the JavaScript for the same page', why: 'A few long selectors are not a meaningful download cost.' },
      ],
      answer: 0,
      explanation:
        'Specificity wars lead to `!important` everywhere. Tools that keep CSS manageable in React projects: CSS Modules (scoped class names), Tailwind CSS (utility classes), CSS-in-JS. On an existing project, follow the team\'s convention.',
      docs: { title: 'MDN: Specificity', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Specificity' },
    },
    {
      id: 'css-inherit-1',
      prompt: 'Which property is inherited by child elements by default?',
      options: [
        { text: '`color`', why: 'Correct. Text-related properties (color, font, line-height) flow down to children.' },
        { text: '`padding`', why: 'Box properties like padding, margin and border are not inherited.' },
        { text: '`border`', why: 'Borders are not inherited.' },
        { text: '`background-color`', why: 'Not inherited, although a transparent child shows its parent\'s background behind it.' },
      ],
      answer: 0,
      explanation:
        'This is why you can set `font-family` and `color` once on `body`. You can force inheritance with `inherit` (for example `color: inherit` on links inside a colored card) or reset with `initial`/`unset`.',
      docs: { title: 'MDN: Inheritance', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascade/Inheritance' },
    },
    {
      id: 'css-figma-1',
      prompt: 'In Figma, a frame uses Auto Layout with a 16px gap. What is the closest CSS equivalent?',
      options: [
        { text: 'A flex container with `gap: 16px` (ideally a spacing token like `var(--space-4)`)', why: 'Correct. Auto Layout maps closely to Flexbox: direction, gap, padding and alignment.' },
        { text: 'Absolute positioning, with fixed coordinates copied over from the Figma frame', why: 'Copying coordinates makes layouts break at any other size or content length.' },
        { text: 'A table, with 16px of `cellspacing` between each of its cells', why: 'Tables are for tabular data, not layout.' },
        { text: '`margin: 16px` on every child element inside the container', why: 'Margins on children add space at the edges too and can collapse. `gap` matches Auto Layout exactly.' },
      ],
      answer: 0,
      explanation:
        'Figma to code: read the design as a spec (Dev Mode/inspect for spacing, sizes, colors, radii, shadows), map Auto Layout to Flexbox and constraints to responsive behavior, turn repeated values into design tokens, match typography exactly, build every state (hover, focus, active, disabled, loading, error, empty), fill the gaps between breakpoints sensibly, verify side by side with real content, and build reusable components.',
      sayIt: 'I treat the design as a spec: measure it, turn repeated values into tokens, build reusable components, and check the result at several screen sizes.',
      docs: { title: 'MDN: gap', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Properties/gap' },
    },
    {
      id: 'css-tokens-1',
      prompt: 'What are design tokens?',
      options: [
        { text: 'Named values for colors, spacing, type sizes, radii and shadows, defined once and reused', why: 'Correct. For example `--color-brand` or `--space-4` as CSS custom properties.' },
        { text: 'Authentication tokens that design tools use to sign in to the team\'s shared library', why: 'Unrelated to auth. Tokens are design decisions with names.' },
        { text: 'Licenses for Figma plugins, shared between designers and developers on a team', why: 'Tokens are values in your code and design system.' },
        { text: 'Single-use CSS classes that each set exactly one property on a single element', why: 'Tokens are reusable values, not classes.' },
      ],
      answer: 0,
      explanation:
        'Tokens keep design and code in sync, make global changes (a brand color, dark mode) a one-line edit, and prevent "magic numbers" scattered through the CSS. CSS custom properties are the native way to implement them.',
      example: {
        lang: 'css',
        code: `:root {
  --color-brand: #0a5cff;
  --space-2: 0.5rem;
  --space-4: 1rem;
  --radius-md: 0.5rem;
}
.button { background: var(--color-brand); padding: var(--space-2) var(--space-4); }`,
      },
      docs: { title: 'MDN: Using CSS custom properties', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Cascading_variables/Using_custom_properties' },
    },
    {
      id: 'css-animate-1',
      prompt: 'Which properties are cheapest to animate for smooth 60fps motion?',
      options: [
        { text: '`transform` and `opacity`', why: 'Correct. They can usually be handled by the compositor without recalculating layout or repainting.' },
        { text: '`width` and `height`', why: 'Changing size forces layout recalculation for the element and often its neighbors, every frame.' },
        { text: '`top` and `left`', why: 'These also trigger layout. Use `transform: translate()` instead.' },
        { text: '`margin` and `padding`', why: 'These change layout and are expensive to animate.' },
      ],
      answer: 0,
      explanation:
        'Also: keep motion subtle and purposeful (roughly 150 to 300ms for UI), and respect `prefers-reduced-motion`. Use a transition for A-to-B state changes (hover) and `@keyframes` animations for multi-step or looping motion. In React, Motion (formerly Framer Motion) is common; GSAP for complex timelines.',
      example: {
        lang: 'css',
        code: `.button { transition: transform 200ms ease; }
.button:hover { transform: translateY(-2px); }

@media (prefers-reduced-motion: reduce) {
  * { animation: none !important; transition: none !important; }
}`,
      },
      docs: { title: 'web.dev: How to create high-performance CSS animations', url: 'https://web.dev/articles/animations-guide' },
    },
    {
      id: 'css-cross-browser-1',
      prompt: 'You want to use a newer CSS feature but still support older browsers. What is the best approach?',
      options: [
        { text: 'Progressive enhancement: a baseline that works everywhere, with `@supports` adding the feature where it exists', why: 'Correct. Everyone gets a working page; modern browsers get the extra polish.' },
        { text: 'Detect the browser name from the user agent string, then serve a separate stylesheet to each browser', why: 'User agent sniffing is fragile. Feature detection is reliable.' },
        { text: 'Only test in Chrome, because other browsers follow its behaviour sooner or later anyway', why: 'Safari, especially iOS Safari, is the most common source of differences and must be tested.' },
        { text: 'Avoid all CSS that is newer than ten years, so every browser shows exactly the same thing', why: 'You would miss Grid, custom properties and more. Check support on MDN or caniuse.com instead.' },
      ],
      answer: 0,
      explanation:
        'Cross-browser routine: test in Chrome, Firefox and Safari/iOS Safari (viewport height, form controls and newer CSS often differ), check support on MDN or caniuse.com, use `@supports` for feature checks, and let build tools (Autoprefixer with Browserslist) add vendor prefixes.',
      docs: { title: 'MDN: @supports', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/At-rules/@supports' },
    },
  ],
};
