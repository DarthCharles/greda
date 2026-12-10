---
"@darthcharles/greda": major
---

Greda 4 requires Tailwind CSS 4.3 or later (`tailwindcss@^4.3.0` is a required
peer dependency). Use an unprefixed Tailwind build and import Greda from the
application's CSS entry:

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
@import "@darthcharles/greda/themes/comal.css"; /* Optional theme */
```

The `@darthcharles/greda/styles.css` and `@darthcharles/greda/tokens.css` exports
are removed. Replace the Greda 3 CSS imports with this setup and remove any
JavaScript imports of Greda's stylesheet. The application generates Greda's
component utilities alongside its own utilities. Remove inline source directives
added to work around state styles being overridden.
Greda's theme sets the page's default font (Tailwind uses `--font-sans` for `html`) unless the app defines its own `--font-sans` in `@theme`.

To override a state style with `className`, use its variant, for example
`data-[state=on]:bg-secondary`. Plain overrides target the resting style.
Tailwind's hover utilities follow the device's hover support. Color opacity
modifiers use `color-mix()`, and a keyboard focus outline stays visible in
forced-colors mode.

The Tailwind entry imports animations from Greda's `tw-animate-css` dependency.
`cn` uses tailwind-merge 3, which recognizes Tailwind 4 utility syntax.
