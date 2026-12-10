import type { Topic } from '../types';

export const accessibility: Topic = {
  slug: 'accessibility',
  title: 'Accessibility (a11y)',
  blurb: 'WCAG, ARIA, keyboard navigation, focus, contrast, forms and testing.',
  questions: [
    {
      id: 'a11y-aria-1',
      prompt: 'What is the "first rule of ARIA"?',
      options: [
        { text: 'Do not use ARIA if a native HTML element already does the job', why: 'Correct. Native elements have roles, states and keyboard support built in.' },
        { text: 'Add `role` attributes to every element', why: 'Redundant or wrong roles make things worse for screen reader users.' },
        { text: 'ARIA attributes make any element keyboard accessible automatically', why: 'ARIA only changes what assistive tech announces. It adds no behavior like focus or key handling.' },
        { text: 'Always use `aria-label` instead of visible text', why: 'Visible text is better for everyone; `aria-label` is for cases with no visible label, like icon-only buttons.' },
      ],
      answer: 0,
      explanation:
        'ARIA fills gaps where HTML has no native solution: `aria-label` for icon-only buttons, `aria-expanded` for toggles, `aria-controls` to link a button to the region it controls, `aria-live` for dynamic messages, `aria-describedby` for hints and errors. "No ARIA is better than bad ARIA."',
      docs: { title: 'W3C: Using ARIA, first rule', url: 'https://www.w3.org/TR/using-aria/#rule1' },
    },
    {
      id: 'a11y-icon-button-1',
      prompt: 'How do you make an icon-only close button accessible?',
      snippet: {
        lang: 'html',
        code: `<button type="button" class="close">
  <svg aria-hidden="true">...</svg>
</button>`,
      },
      options: [
        { text: 'Add `aria-label="Close dialog"` to the button', why: 'Correct. The button now has an accessible name that screen readers announce.' },
        { text: 'Add `title="X"` to the SVG', why: 'The SVG is hidden from assistive tech, and "X" is not a meaningful name anyway.' },
        { text: 'Nothing; screen readers describe icons automatically', why: 'Screen readers cannot interpret icon shapes. Without a name it is announced as just "button".' },
        { text: 'Add `role="button"`', why: 'It is already a `<button>`, so the role is redundant. The missing piece is the name.' },
      ],
      answer: 0,
      explanation:
        'Every interactive element needs an accessible name. Sources, in order of preference: visible text content, a `<label>`, `aria-labelledby` pointing to visible text, or `aria-label`. Decorative icons inside a labeled control should be `aria-hidden="true"` so they are not announced twice. Visually hidden text (an `.sr-only` class) is another option.',
      docs: { title: 'MDN: aria-label', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-label' },
    },
    {
      id: 'a11y-focus-1',
      prompt: 'A designer asks you to remove the focus outline because it "looks ugly". What should you do?',
      options: [
        { text: 'Replace it with a custom, clearly visible focus style (for example using `:focus-visible`)', why: 'Correct. Keyboard users need to see where they are; you can make it look on-brand.' },
        { text: 'Add `outline: none` everywhere, since mouse users never need to see the focus ring', why: 'Keyboard users then have no idea which element is focused. This fails WCAG.' },
        { text: 'Remove it only on mobile, where keyboards are never used to navigate the page', why: 'Keyboard users exist on all devices, including tablets with keyboards.' },
        { text: 'Make the outline the same color as the background, so it is there but not visible', why: 'That is the same as removing it.' },
      ],
      answer: 0,
      explanation:
        '`:focus-visible` shows focus styles for keyboard navigation but usually not for mouse clicks, which addresses the designer\'s concern without hurting accessibility. Keyboard checklist: everything works with Tab, Shift+Tab, Enter, Space and Esc, in a logical order; there is a skip link; modals trap focus and return it on close.',
      example: {
        lang: 'css',
        code: `:focus-visible {
  outline: 3px solid var(--color-brand);
  outline-offset: 2px;
}`,
      },
      docs: { title: 'MDN: :focus-visible', url: 'https://developer.mozilla.org/en-US/docs/Web/CSS/Reference/Selectors/:focus-visible' },
    },
    {
      id: 'a11y-modal-1',
      prompt: 'Which behavior is expected from an accessible modal dialog?',
      options: [
        { text: 'Focus moves in on open, stays trapped inside, Esc closes it, and focus returns to the trigger', why: 'Correct. The native `<dialog>` element with `showModal()` handles much of this for you.' },
        { text: 'Focus stays on the page behind it, so keyboard users do not lose their place on the page', why: 'Then keyboard users would tab through hidden content behind the modal.' },
        { text: 'It must close automatically after a few seconds, so it never blocks the page for long', why: 'Timed closing is hostile to users who need more time.' },
        { text: 'It should only be closable with the mouse, so keyboard users cannot dismiss it by accident', why: 'Everything must work with the keyboard.' },
      ],
      answer: 0,
      explanation:
        'The page behind should be inert (not reachable or announced). `<dialog>` + `showModal()` gives you focus movement, Esc to close, a backdrop and an inert background. Otherwise use a tested library (Radix, React Aria, Headless UI) rather than building focus traps from scratch.',
      docs: { title: 'WAI-ARIA APG: Dialog (modal) pattern', url: 'https://www.w3.org/WAI/ARIA/apg/patterns/dialog-modal/' },
    },
    {
      id: 'a11y-contrast-1',
      prompt: 'What are the WCAG AA minimum contrast ratios?',
      options: [
        { text: '4.5:1 for normal text; 3:1 for large text and UI components', why: 'Correct. These are the numbers most teams target.' },
        { text: '2:1 for all text, whatever its size, and nothing for UI parts', why: 'Far too low; many users with low vision could not read it.' },
        { text: '7:1 for all text and UI components, whatever their size', why: '7:1 is the stricter AAA level for normal text.' },
        { text: 'There is no contrast requirement at level AA, only at AAA', why: 'Contrast is a core WCAG success criterion.' },
      ],
      answer: 0,
      explanation:
        'Large text is about 24px regular or about 19px bold (18pt / 14pt bold). UI components and graphical objects (input borders, icons, focus indicators) need 3:1 against their background. Also never rely on color alone to convey meaning: for example add an icon or text to red error states.',
      docs: { title: 'W3C: Understanding contrast (minimum)', url: 'https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html' },
    },
    {
      id: 'a11y-alt-1',
      prompt: 'An image is purely decorative (a background swirl). What should its `alt` be?',
      options: [
        { text: '`alt=""` (empty)', why: 'Correct. An empty alt tells screen readers to skip the image.' },
        { text: 'Omit the `alt` attribute entirely', why: 'Without `alt`, some screen readers read the file name instead, like "swirl-final-v2.png".' },
        { text: '`alt="image"`', why: 'This adds noise without information.' },
        { text: '`alt="decorative swirl background graphic"`', why: 'Describing decoration wastes screen reader users\' time.' },
      ],
      answer: 0,
      explanation:
        'Meaningful images need alt text that conveys their purpose in context (for a linked logo: "Acme home", not "logo"). Decorative images get `alt=""`. Other basics: a `<label>` for every input, clear error messages linked with `aria-describedby`, and a `lang` attribute on `<html>`.',
      docs: { title: 'W3C: Decorative images', url: 'https://www.w3.org/WAI/tutorials/images/decorative/' },
    },
    {
      id: 'a11y-label-1',
      prompt: 'Which form markup is accessible?',
      options: [
        { text: '`<label for="email">Email</label> <input id="email" type="email">`', why: 'Correct. The label is programmatically linked, announced by screen readers, and clicking it focuses the input.' },
        { text: '`<input type="email" placeholder="Email address" aria-describedby="hint">`', why: 'Placeholders disappear on typing, often have low contrast, and are not a reliable label.' },
        { text: '`<p class="label">Email</p> <input type="email" name="email">`', why: 'The text is visually near the input but not connected to it for assistive tech.' },
        { text: '`<input type="email" name="email" title="Email address">`', why: '`title` is inconsistently announced and invisible to touch users.' },
      ],
      answer: 0,
      explanation:
        'Wrapping also works: `<label>Email <input type="email"></label>`. Use the right input `type` (email, tel, number) for better mobile keyboards and autofill, add `autocomplete` attributes, and connect error messages with `aria-describedby` plus `aria-invalid="true"`.',
      docs: { title: 'MDN: The label element', url: 'https://developer.mozilla.org/en-US/docs/Web/HTML/Reference/Elements/label' },
    },
    {
      id: 'a11y-live-1',
      prompt: 'After the user clicks "Add to cart", a small "Added!" message appears. How do you make sure screen reader users hear it?',
      options: [
        { text: 'Put it in an element with `aria-live="polite"` (or `role="status"`) that is already in the DOM', why: 'Correct. Screen readers announce changes inside live regions.' },
        { text: 'Make the message red and bold, so it stands out clearly from the rest of the page', why: 'Color is visual only and conveys nothing to a screen reader.' },
        { text: 'Move focus to the message as it appears, then move it back to the button after a second', why: 'Stealing focus for a small status update disrupts the user\'s flow. Live regions are designed for this.' },
        { text: 'Use `alert()`, which every screen reader reads out and which needs no extra markup', why: 'Native alerts are disruptive and block the page. A polite live region is the right tool.' },
      ],
      answer: 0,
      explanation:
        'Live regions should exist before their content changes; inject text into an already-present container. Use `polite` for non-urgent updates (waits until the user is idle) and `assertive` / `role="alert"` only for urgent errors.',
      docs: { title: 'MDN: ARIA live regions', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Guides/Live_regions' },
    },
    {
      id: 'a11y-dropdown-1',
      prompt: 'You are building a custom dropdown menu button. Which attribute tells screen readers whether the menu is open?',
      options: [
        { text: '`aria-expanded="true"` / `"false"` on the toggle button', why: 'Correct. Update it whenever the menu opens or closes.' },
        { text: '`aria-hidden="false"` on the toggle button while it is open', why: '`aria-hidden` hides or shows elements to assistive tech; it does not describe open state.' },
        { text: '`tabindex="-1"` on the button while the menu is showing', why: 'That removes the button from tab order, making it unreachable by keyboard.' },
        { text: '`role="dropdown"` on the button, with `open` on the menu', why: 'There is no ARIA role called "dropdown".' },
      ],
      answer: 0,
      explanation:
        'Accessible dropdown checklist: a real `<button>` toggle with `aria-expanded` and `aria-controls`, keyboard support (Enter/Space to open, arrow keys to move, Esc to close and return focus), visible focus, and closing on outside click. For a select-like widget, consider native `<select>` or a tested library first.',
      docs: { title: 'MDN: aria-expanded', url: 'https://developer.mozilla.org/en-US/docs/Web/Accessibility/ARIA/Reference/Attributes/aria-expanded' },
    },
    {
      id: 'a11y-test-1',
      prompt: 'Which is the most complete way to check accessibility quickly?',
      options: [
        { text: 'Use the page with only a keyboard, run an automated checker (Lighthouse or axe), and try a screen reader', why: 'Correct. Automated tools catch roughly a third to half of issues; manual checks catch the rest.' },
        { text: 'Run Lighthouse and aim for a score of 100, which means the page is fully accessible to everyone', why: 'A perfect score does not mean the page is usable. Tools cannot judge focus order, meaning or alt text quality.' },
        { text: 'Ask the design team whether the layout looks clean and readable on desktop and on mobile', why: 'Visual polish says nothing about keyboard or screen reader access.' },
        { text: 'Add ARIA attributes to every element and assume that screen readers will handle the rest', why: 'Misused ARIA often makes accessibility worse.' },
      ],
      answer: 0,
      explanation:
        'Accessibility means everyone can use the site: keyboard-only users, screen reader users, people with low vision or color blindness, and people with motor or cognitive differences. The standard is WCAG; most teams aim for level AA. Bake it into shared components so every page benefits.',
      docs: { title: 'W3C: Easy checks, a first review', url: 'https://www.w3.org/WAI/test-evaluate/preliminary/' },
    },
    {
      id: 'a11y-skip-1',
      prompt: 'What is a "skip link"?',
      options: [
        { text: 'A link at the top of the page, visible on focus, that jumps straight to the main content', why: 'Correct. It saves tabbing through the whole navigation on every page.' },
        { text: 'A link that skips the cookie banner, so visitors do not have to accept it first', why: 'Not the standard meaning, though banners should be keyboard-dismissable.' },
        { text: 'A broken link that search engines skip over when they crawl and index the page', why: 'Unrelated to accessibility.' },
        { text: 'A link hidden with `display: none` that only screen readers can find and use', why: 'An element with `display: none` cannot be focused, so it would never be usable.' },
      ],
      answer: 0,
      explanation:
        'A typical implementation: `<a class="skip-link" href="#main">Skip to content</a>` as the first focusable element, visually hidden until it receives focus, pointing at `<main id="main">`.',
      docs: { title: 'WebAIM: Skip navigation links', url: 'https://webaim.org/techniques/skipnav/' },
    },
  ],
};
