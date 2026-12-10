---
"@darthcharles/greda": major
---

Greda 4 requires Tailwind CSS 4.3 or later within version 4. The required peer
dependency is `tailwindcss: ^4.3.0`. Apps without Tailwind, Tailwind 3 apps, and
apps using Tailwind's `prefix()` are unsupported.

### Migrate the CSS imports

Greda 3.x setup with Tailwind:

```css
@import "tailwindcss";
@import "@darthcharles/greda/styles.css" layer(components);
@import "@darthcharles/greda/tokens.css";
@import "@darthcharles/greda/themes/comal.css";
```

Some 3.x apps imported the stylesheet in JavaScript with
`import "@darthcharles/greda/styles.css";`.

Greda 4.0 setup in your application's Tailwind CSS entry:

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
@import "@darthcharles/greda/themes/comal.css"; /* Optional theme */
```

Remove all JavaScript imports of Greda CSS. The
`@darthcharles/greda/styles.css` and `@darthcharles/greda/tokens.css` exports
are removed.

### Review component overrides

Your Tailwind build generates Greda's component classes alongside your app's
utilities in the same `utilities` layer. Through `cn`, `className` replaces
default classes of the same kind and with the same variants. Plain classes
override resting styles. State styles such as `data-[state=on]:…`,
`aria-[invalid=true]:…`, and `hover:…` take precedence in those states. To
override a state style, use the matching variant, such as
`data-[state=on]:bg-secondary`. In 3.x layered setups, a plain app class could
also override a component's state styles.

Generated resting utilities now preserve Toggle pressed styles, Button hover
styles, Checkbox checked styles, invalid field borders, and DateStrip's today
border. Remove workarounds that list Greda's state classes, such as
`@source inline("data-[state=on]:bg-primary …")`.

### Other styling changes

- The Tailwind entry imports animations from Greda's `tw-animate-css`
  dependency. Apps can omit their own installation and import. Keeping an
  existing import is harmless.
- Hover utilities use `@media (hover: hover)` and apply on any device that
  supports hover. Greda 3.x also required a fine primary pointer.
- Opacity modifiers on brand colors use `color-mix()`.
- Focus outlines use `outline-hidden` to stay visible in forced-colors mode.
- App `@theme` overrides such as `--font-sans` also reach Greda components
  that use the corresponding utilities. Tailwind uses `--font-sans` for the
  page's default font, so Greda's theme supplies that default when the app
  leaves it unset.
- `cn` uses tailwind-merge 3, which recognizes Tailwind 4 utility syntax.
