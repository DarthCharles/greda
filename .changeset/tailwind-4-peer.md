---
"@darthcharles/greda": major
---

Greda 4 requires Tailwind CSS 4.3 or later. Use an unprefixed Tailwind build and
import Greda from the application's CSS entry:

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
@import "@darthcharles/greda/themes/comal.css"; /* Optional theme */
```

Replace the Greda 3 CSS imports with this setup and remove any JavaScript imports
of Greda's stylesheet. The application generates Greda's component utilities
alongside its own utilities. Remove inline source directives added to work around
state styles being overridden.
Greda's theme sets the page's default font (Tailwind uses `--font-sans` for `html`) unless the app defines its own `--font-sans` in `@theme`.

To override a state style with `className`, use its variant, for example
`data-[state=on]:bg-secondary`. Plain overrides target the resting style.
Tailwind's hover utilities follow the device's hover support. Color opacity
modifiers use `color-mix()`, and a keyboard focus outline stays visible in
forced-colors mode.
