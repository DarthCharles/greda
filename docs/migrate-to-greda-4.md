# Migrate from Greda 3.x to 4.0

Upgrade the package and update your application's Tailwind CSS entry together.
Greda 4.0 requires unprefixed Tailwind CSS `^4.3.0`. Apps that cannot use an
unprefixed Tailwind 4 build can stay on Greda 3.x.

## Upgrade the package

Install Greda 4.0 after it is published.

```sh
npm install @darthcharles/greda@^4.0.0
```

If your app already uses Tailwind CSS `^4.3.0`, keep its existing build
integration. If you are adopting Tailwind or upgrading from Tailwind 3, set up
Tailwind CSS 4.3 or later within version 4 for your build tool first. Review
how Tailwind Preflight affects your application's page styles.

## Update your Tailwind CSS entry

Import Greda immediately after Tailwind, with any optional Greda theme after
Greda's entry. The example imports Comal.

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
@import "@darthcharles/greda/themes/comal.css";
```

Keep your theme and color scheme attributes, such as `data-theme="comal"` and
`data-color-scheme="light"`, on the same element. Remove references to the
retired `@darthcharles/greda/styles.css` and `@darthcharles/greda/tokens.css`
exports, along with any JavaScript imports of Greda CSS. Keep loading your
application's Tailwind stylesheet through its existing entry point.

Your Tailwind build generates Greda's component utilities from the package.
Remove any `@source inline(...)` directives added solely to generate Greda
state classes. Greda's entry also imports its animation dependency,
`tw-animate-css`.

## Review overrides and verify the app

- Use a plain utility in `className` to change a resting style. To change a
  state style, match its variant. For example, use
  `data-[state=on]:bg-secondary` for a pressed Toggle or
  `aria-[invalid=true]:border-destructive` for an invalid field.
- Check your app's `@theme` values, especially `--font-sans`. They also apply
  where Greda components use the corresponding Tailwind utilities.
- Run your app's build and browser checks. Verify hover, pressed, checked, and
  invalid styles, keyboard focus, and the themes and color schemes you use.

## Meal Planner

In `client/src/styles.css`, keep the font import above the Tailwind and theme
imports.

```css
@import "tailwindcss" source(".");
@import "@darthcharles/greda/tailwind.css";
@import "@darthcharles/greda/themes/comal.css";
@import "./theme.css";
```

Tailwind still scans Greda's package source when `source(".")` limits
automatic detection for the app. Remove the `@source inline(...)` workaround
that lists `data-[state=on]:bg-primary` and
`data-[state=on]:text-primary-foreground`. Keep the app's `@theme` and
`@layer base` rules, verify DM Sans in the app and in Greda components, and
run the client's pre-commit checks.
