# Greda

Composable React components with a neutral base theme and CSS tokens you control.
Built from shadcn/ui New York and Radix primitives. Requires Tailwind CSS 4.3 or
later within version 4. Supports React 18 and 19.

**[Explore Storybook](https://elegant-hotteok-cbb834.netlify.app/)** ·
[Getting started](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/introduction-overview--getting-started) ·
[Design tokens](https://elegant-hotteok-cbb834.netlify.app/?path=/story/design-tokens--overview)

## Quick start

Upgrading from 3.x? See the [Greda 4 migration guide](docs/migrate-to-greda-4.md).

Install into an existing React application with React and React DOM 18.2+ or 19:

```bash
npm install @darthcharles/greda
```

Set up Tailwind CSS 4.3 or later within version 4 and add Greda to your
application's Tailwind CSS entry:

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
```

Your application's Tailwind build generates Greda's component classes from the package.

Then import the components you need:

```tsx
import { Button } from "@darthcharles/greda";

export function Example() {
  return <Button>Continue</Button>;
}
```

Greda includes a neutral base theme. Brand themes are optional.
Your application controls its own page layout, backgrounds, and fonts. React
and React DOM remain peer dependencies outside the ESM bundle.

Visit [Storybook](https://elegant-hotteok-cbb834.netlify.app/) for component APIs,
variants, interaction examples, and accessibility guidance.

Greda and application markup share unprefixed utility classes such as
`surface-primary`, `text-primary`, and `border-primary`. Use them in your own
markup. See the introduction guide for supported utilities and
[Component layout and appearance](#component-layout-and-appearance) for `className`.

## Icons

Import Lucide icons and types through Greda's dedicated entry point. No separate
`lucide-react` installation is required:

```tsx
import { Button } from "@darthcharles/greda";
import { Plus, type LucideProps } from "@darthcharles/greda/icons";

const iconProps = { strokeWidth: 1.5 } satisfies LucideProps;

export function AddButton() {
  return (
    <Button size="icon" aria-label="Add item">
      <Plus {...iconProps} aria-hidden="true" />
    </Button>
  );
}
```

This entry point re-exports the installed Lucide API, including `LucideIcon` and
`LucideProps`, with the original SVG props and refs. Use named icon imports so
your bundler can remove unused icons. Icons inherit the current text color;
standalone icons accept `size`, `color`, and `strokeWidth`. Greda buttons size
their SVG icons automatically. Standalone icons do not require Greda's CSS.
Give icon-only controls an accessible name and hide decorative icons with
`aria-hidden="true"`.

See the [Iconography guide](src/stories/Iconography.mdx) for common icons, sizing,
stroke weight, color inheritance, and accessible composition examples.

## Buttons

`Button` defaults to `type="button"`, `variant="default"`, and `size="default"`.
Set `type="submit"` explicitly for form submission. Use the default variant for
the main action, secondary or outline for alternatives, and ghost for actions
that need less emphasis. Destructive identifies actions with destructive
consequences. The link variant changes styling; use `asChild` with an anchor for
navigation.

Use `size="icon-sm"`, `size="icon"`, or `size="icon-lg"` for square icon-only
buttons with an accessible name. They match the heights of `sm`, `default`, and
`lg` at 28, 32, and 48 CSS pixels with default spacing.

`loading` sets `aria-busy` and disables native buttons. Supply a useful label,
such as “Saving…”. With `asChild`, the child retains its semantics; disabled and
loading do not prevent an anchor from navigating.

On coarse pointers, small buttons get an invisible hit area of at least 44 × 44
CSS pixels where space permits. Leave at least 8 CSS pixels between controls
in rows and stacks, including between wrapped rows. The default `gap-xs`
provides this spacing. Tighter arrangements can have overlapping hit areas.

See the [Button reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-button--docs)
for variant guidance, defaults, sizes, keyboard interaction, and a form example.

## Toggle buttons

Use `Toggle` for new pressed buttons. It exposes its pressed state to
assistive technology and supports click, Enter, and Space. For existing code,
set `aria-pressed` to the current selection state and update it in `onClick` on
a `Button` or a native button styled with `buttonVariants`.

See the [Toggle reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-toggle--docs)
for examples.

## Toggle groups

Use `ToggleGroup` and `ToggleGroupItem` for related choices that wrap as needed.
Choose `type="single"` for one pressed item at a time or `type="multiple"` for
independent selections. Label the group and use the arrow keys to move between
items.

See the [Toggle Group reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-toggle-group--docs)
for selection and wrapping examples.

## Separators

Use `Separator` to divide content horizontally or vertically. Set
`decorative={false}` when the division should be exposed to assistive technology.

See the [Separator reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-separator--docs)
for both orientations.

## Items

Use `Item` to compose a row with a title, optional description, and trailing
actions. Use `asChild` with a link or button for an interactive row, and add
`ItemGroupHeader` to name an `ItemGroup` with a tinted band. Set `sticky` on the
header to keep it in view while its group scrolls.
Use `inset="flush"` on rows that should align with a surrounding heading
or other content. `ItemSeparator` spans the group at the same column edges.

See the [Item reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-item--docs)
for examples of links, badges, and headed groups.

## Tabs

Use `Tabs` with a named `TabsList` and matching `TabsTrigger` and
`TabsContent` values. Set `stableHeight` on `Tabs` to reserve the tallest
panel's height. In this mode, place the list and panels directly inside
`Tabs`. Inactive panels stay mounted and are unavailable for interaction.

See the [Tabs reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-tabs--docs)
for keyboard interaction and panel examples.

## Date strips

Use `DateStrip` with `DateStripItem` to choose or navigate between ISO
calendar dates in a tinted track. In select mode, provide a matching
`defaultValue` or a controlled `value` and `onValueChange`. Use
`mode="navigate"` for buttons or links to dated sections.

See the [Date Strip reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-date-strip--docs)
for locale formatting, markers, and keyboard interaction.

## Index rails

Use `IndexRail` with `IndexRailItem` to jump to headings in a long grouped
list. Place the rail after the list in the DOM and position it beside the list.
When it overlays a scrolling list, inset it so it stays clear of the scrollbar.
Give the rail an accessible name and point each enabled item to its group's `id`.
Tap a mark or drag along the rail to jump between groups without changing the
URL. The rail marks the group in view as the reader scrolls. Set `active` on
every item to control the mark yourself, or call `event.preventDefault()` in
`onClick` to replace the jump.

See the [Index Rail reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-index-rail--docs)
for grouped lists, accessible labels, and scroll tracking.

## Status badges

`Badge` displays short, noninteractive labels. Use `variant="warning"` for
something that needs attention, `variant="info"` for an update, and
`variant="success"` for a confirmed outcome. Include visible text that describes
the status.

See the [Badge reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-badge--docs)
for examples in both color schemes.

## Radio groups

Use `RadioGroup` and `RadioGroupItem` to choose one option from a visible set.
Label the group and each item. Use `defaultValue` for an initial selection or
`value` and `onValueChange` for controlled state; `name` and `required` support forms.

See the [Radio Group reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-radio-group--docs)
for composition, keyboard interaction, horizontal layout, and validation examples.

## Collapsible content

Use `Collapsible`, `CollapsibleTrigger`, and `CollapsibleContent` for optional
content that expands in place. Use `defaultOpen` for an initially expanded panel
or `open` and `onOpenChange` for controlled state. Compose the trigger with
`Button` through `asChild` for button variants and sizes.

See the [Collapsible reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-collapsible--docs)
for keyboard interaction, composition, and disabled states.

## Drawer

Use `Drawer` for a panel that opens from a viewport edge.
It opens from the bottom by default. Compose
`DrawerTrigger`, `DrawerContent`, `DrawerTitle`, and a visible `DrawerClose`
control. Add `DrawerDescription` when introductory text helps. Use the Close
button, Escape, or a tap on the backdrop to dismiss the drawer. Add
`<DrawerHandle />` for a visible swipe-to-dismiss grip. Pass a scoped theme
element to `DrawerContent` through `container`.

Set `fixedHeight` on a bottom `Drawer` to keep it at 90% of the dynamic
viewport height, subject to safe-area and viewport spacing. Give the body
`flex: 1`, `min-height: 0`, and `overflow-y: auto` so it fills the space
between the header and footer and scrolls when needed.

Modal `DrawerContent` and `DialogContent` use an HTML dialog’s `::backdrop` by
default when launched as a standalone iOS or iPadOS web app. Regular browser
tabs use the fixed backdrop by default. Set `nativeBackdrop={true}` to opt in
on any supported browser or `nativeBackdrop={false}` to use the fixed backdrop.
Greda overlays nested in a native modal portal into the dialog automatically.
To choose a custom `container` for a nested overlay, use an element inside that
dialog.

See the [Drawer reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-drawer--docs)
for keyboard interaction, sizing, and themed examples.

## Form fields

`Input`, `Textarea`, `SelectTrigger`, and `ComboboxInput` use `surface-raised`.
Unselected `Checkbox` and `RadioGroupItem` use the same surface. Checked radios
and checked or indeterminate checkboxes use the primary fill.

Use `Input` with `textAlign="center"` and `numeric` for a quantity field between
stepper buttons. Alignment defaults to start, and both `start` and `end` follow
the writing direction. `numeric` opts into equal-width digits when the font
supports them. See the [Input reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-input--docs).

## Searchable selection

Use `Combobox` for filtering as you type and optional option creation. It uses
existing Radix dependencies. `Select` remains available for simple selection.

Use the Tailwind entry from Quick start, then compose the field:

```tsx
import {
  Combobox, ComboboxInput, ComboboxContent, Label,
} from "@darthcharles/greda";

const materials = [
  { value: "clay", label: "Clay", keywords: ["pottery"] },
  { value: "linen", label: "Linen" },
];

export function MaterialField() {
  return (
    <>
      <Label htmlFor="material">Material</Label>
      <Combobox
        options={materials}
        name="material"
        onCreate={(label) => ({ value: crypto.randomUUID(), label })}
      >
        <ComboboxInput id="material" placeholder="Choose or create" required />
        <ComboboxContent />
      </Combobox>
    </>
  );
}
```

See the [usage guide](src/stories/Combobox.mdx) for controlled state, remote
search, creation callbacks, forms, and keyboard interaction. Explore the
[Storybook examples](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-combobox--docs)
for component states.

## Loading placeholders

Use `Skeleton` to reserve space while content loads. Set its dimensions with
`className` and communicate loading on the surrounding region with `aria-busy`.
The placeholder is hidden from assistive technology by default and its pulse
respects reduced motion preferences.

See the [Skeleton reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-skeleton--docs)
for bar, list row, and card examples.

## Dropdown menus

Use `DropdownMenu` for overflow actions, with a named `DropdownMenuTrigger`
and `DropdownMenuContent`. Use `variant="destructive"` on an item that removes
data. Pass a scoped theme element to menu or submenu content through `container`.

See the [Dropdown Menu reference](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/components-dropdown-menu--docs)
for keyboard interaction, checked items, and submenus.

## Tailwind setup

Use Greda's single CSS entry in your application's Tailwind stylesheet. It
provides tokens, utilities such as `surface-primary` and `text-display`,
animations, and the scoped `.comal-ui` baseline.

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
```

```tsx
<div className="bg-primary p-md text-primary-foreground hover:bg-primary-hover">
  Your content
</div>
```

Keep Greda's CSS imports in the Tailwind stylesheet so the build processes
them. Import Greda's components and helpers from JavaScript. Greda supports
unprefixed Tailwind CSS builds in the `^4.3.0` peer range.
Tailwind's `prefix()`, Tailwind 3, and apps without Tailwind are unsupported.
The `dark:` variant follows `data-color-scheme="dark"`.

## Component layout and appearance

Use `className` on a Greda component for layout and position, such as width,
alignment, grid placement, and sticky offsets:

```tsx
import { Button } from "@darthcharles/greda";

export function ContinueAction() {
  return <Button className="w-full sm:w-auto">Continue</Button>;
}
```

Do not use it to change color, spacing, radius, border, shadow, or typography.
Choose a variant or size, or set [theme tokens](#theming) to change the look
everywhere. If a look is missing, request it in Greda.

## Typography

Use shared typography roles with Tailwind:

```tsx
<h1 className="text-display text-primary">Take your time.</h1>
<p className="text-body text-secondary">A little room to explore.</p>
<p className="text-caption text-muted">Materials included</p>
```

Use `text-display`, `text-title`, `text-subtitle`, `text-body`, `text-label`,
`text-caption` and `text-eyebrow` for complete styles: family, size, weight, line
height and tracking. `text-subtitle` is the 20px style of Card and Dialog titles;
it follows the title role's family, weight, line height and tracking.
Colors, margins, casing, italics and HTML semantics remain independent. Existing
size utilities such as `text-sm` still work; `font-medium` can adjust one part of
a role. Tailwind 4 can generate variants such as `md:text-title`.

Customize a role on the same theme boundary using `--type-ROLE-family`, `-size`,
`-weight`, `-leading` and `-tracking`, for example
`--type-display-size: clamp(2rem, 6vw, 4rem)`. Font aliases rebind at theme
boundaries so scoped font overrides apply. See **Design Tokens → Typography**
in Storybook to choose a style, customize its tokens, and browse the foundation
reference. Each style has a live preview and expandable token details.

## Theming

The **Theming** section in Storybook documents the optional brand themes.
Import an optional theme after Greda's entry in the application's Tailwind
stylesheet. For example, import Cobalto:

```css
@import "tailwindcss";
@import "@darthcharles/greda/tailwind.css";
@import "@darthcharles/greda/themes/cobalto.css";
```

Select it on the document root with
`<html data-theme="cobalto" data-color-scheme="light">`.

Cobalto supplies blue/paper colors, Arial/Helvetica and square corners, with a
complementary dark palette selected by `data-color-scheme="dark"` on the same
element. Importing it alone leaves the neutral base unchanged. The application
still controls page backgrounds and fonts. Select **cobalto** in Storybook to
preview components, and see the [composition recipe](src/stories/Cobalto.mdx)
for large mixed-weight titles, an asterisk, a polaroid photo, scoped portals,
and Tailwind 4 import order. The recipes use Tailwind utilities directly in JSX;
compile them with your application’s Tailwind 4 setup.

Comal is also available as an optional theme. Import
`@darthcharles/greda/themes/comal.css` after the package stylesheet and set
`data-theme="comal"` with `data-color-scheme="light"` or `"dark"` on the same
element. Inspired by Mexican cazuelas de barro, it uses cream backgrounds,
near-white raised surfaces, quiet stone supporting surfaces and borders,
charcoal text, terracotta actions, pale sage tertiary panels, and stone secondary controls,
with clay-tinted interaction fills and rounded corners. Dark mode pairs seasoned charcoal
surfaces with cream text, soft terracotta actions with dark text, and olive tertiary surfaces. Its
standard text roles and field borders support the primary, secondary,
raised, tertiary, accent, and secondary-control surfaces in both color schemes.
Badge backgrounds stay stable on hover; buttons retain their hover feedback.
Headings use Lora and body text uses Source Sans 3; load both in your application
or override `--font-heading` and `--font-sans`. No fonts are downloaded or bundled
by these themes. Theme exports can be imported together and selected by attribute.
See the [Comal composition recipe](src/stories/Comal.mdx) for a complete fictional
workshop page, optional font setup, responsive layout and copyable Tailwind JSX.

Matrix adds a terminal identity with green actions, system monospace fonts and
square controls. Import `@darthcharles/greda/themes/matrix.css` after the package
stylesheet and set `data-theme="matrix"` with `data-color-scheme="dark"` for
green-black surfaces, or `"light"` for pale green surfaces. No font setup is
required. Select **matrix** in Storybook to preview components, or see the
[Matrix composition recipe](src/stories/Matrix.mdx) for a responsive console
layout and Tailwind 4 setup.

La Viuda combines cream surfaces, chile-red actions, soft green supporting
surfaces, Geist typography, and modest corners. Import
`@darthcharles/greda/themes/la-viuda.css` after the package stylesheet and set
`data-theme="la-viuda"` with `data-color-scheme="light"` or `"dark"` on the same
boundary. Load Geist in your application or supply `--font-geist-sans`; the theme
also supports custom font overrides and falls back to Arial/Helvetica. Select
**la-viuda** in Storybook to explore the theme and its Tokens palette, or see the
[La Viuda composition recipe](src/stories/LaViuda.mdx) for a static ranch shop
with produce and ranch goods, product photography, a sample basket, font setup,
and Tailwind 4 integration.

Workbench draws on IDE palettes with slate surfaces, amber actions, and violet
secondary backgrounds. Import
`@darthcharles/greda/themes/workbench.css` after the package stylesheet and set
`data-theme="workbench"` for dark mode. Add `data-color-scheme="light"` to
switch to light mode. Load Poppins in your application to match the
[Workbench cinema program recipe](src/stories/Workbench.mdx), which
groups Cards, Badges, and Buttons to show available and sold-out screenings.

Ledger pairs warm paper surfaces with navy text and actions, peach interaction states,
modestly rounded controls, and an Avenir Next font stack. Import
`@darthcharles/greda/themes/ledger.css` after the package stylesheet and set
`data-theme="ledger"` with `data-color-scheme="light"` or `"dark"` on the same
element. The [Ledger composition recipe](src/stories/Ledger.mdx) shows a static
monthly ledger with totals, accounts, statement review, and transactions.

Customization is optional. To change the default theme, import your own
`theme.css` after the package stylesheet and override the base colors or other
tokens you need.
Unspecified values keep their base defaults, and components and color utilities
automatically use your overrides:

```css
/* theme.css */
:root {
  --base-primary: 9.500 55.556% 42.353%;
  --base-primary-hover: 9.714 56.150% 36.667%;
  --radius: 0.75rem;
}
```

Colors use space-separated HSL channels without an `hsl()` wrapper;
`--overlay` also includes alpha. Other tokens accept ordinary CSS values.

Consumers override only the generic base colors: `--base-primary`,
`--base-primary-hover`, `--base-secondary`, `--base-tertiary`, `--base-accent`,
`--base-destructive`, `--base-warning`, `--base-info`, `--base-success`,
`--base-white`, `--base-black`, and selected
`--base-gray-*` steps (50, 100, 200, 300, 500, 600, 800, 900). Every theme uses
the same names. Greda assigns them to independent roles and utilities:

| Category | Utility examples | Default light base colors |
| --- | --- | --- |
| Surfaces | `surface-primary`, `surface-secondary`, `surface-tertiary`, `surface-inverse` | White, gray-100, tertiary, black |
| Text | `text-primary`, `text-secondary`, `text-muted`, `text-inverse` | Black, gray-600, gray-500, white |
| Borders | `border-primary`, `border-secondary`, `border-inverse` | Gray-200, gray-100, gray-600 |

`bg-primary` / `bg-secondary` use base primary/secondary action colors.
Base uses distinct secondary and hover/focus accent shades in both color schemes;
override `--base-secondary` and `--base-accent` independently to customize them.
Primary text and borders use their neutral base assignments independently.
Each bundled theme supplies warning, info, and success colors in both schemes.
Pair status fills with their matching foregrounds, such as `bg-warning` with
`text-warning-foreground`.
Dark assignments are built in. Define base overrides on `:root` or a
`data-theme` element; scoped themes automatically rebind the role variables.
Consumers do not need to declare surface, text, or border tokens.
`surface-tertiary` uses `--base-tertiary`: soft blue (`#eff6ff`) in Base and
pale sage (`#ced8c4`) in Comal, with darker counterparts in dark mode.
Override `--base-tertiary` to customize this surface independently of accent
backgrounds and hover states.

Tailwind generates role utilities with responsive, hover, focus, and opacity
modifiers. Hover utilities apply on devices that support hover. Keyboard focus
styles work independently. Start with Storybook's
**Design Tokens → Overview**. **Base colors** shows the palette you customize,
with brand/state colors first and neutrals second. **Color roles** combines
surface, text, and border assignments with live examples. Other foundations
have separate pages.

`text-primary`, `text-secondary`, `text-muted`, `border-primary`, and
`border-secondary` use their category roles. Use `text-action` and
`border-action` for action colors. Greda derives component tokens from the
shared roles. Tooltip uses inverse surface and text roles.

Set `data-color-scheme="dark"` on `<html>` for the base dark palette. Brand
overrides need matching dark colors. Apply themes to `<html>` so portaled
content inherits them; scoped themes use the content component's `container` prop.

The [introduction guide](https://elegant-hotteok-cbb834.netlify.app/?path=/docs/introduction-overview--getting-started)
covers fonts, dark mode, and scoped portals. Browse the
[interactive token catalog](https://elegant-hotteok-cbb834.netlify.app/?path=/story/design-tokens--overview)
for token defaults.

## Spacing

Use `3xs`, `2xs`, `xs`, `sm`, `md`, `lg`, `xl`, `2xl`, and `3xl` for spacing,
control and icon sizes, and offsets. Tailwind generates utilities such as
`p-sm`, `mt-md`, `gap-sm`, `size-md`, `h-xl`, `min-w-xs`,
`top-xs`, and `-translate-y-xs`. The scale also covers flex basis, sibling
spacing, scroll spacing, border spacing, and text indent. Use responsive
variants such as `md:gap-lg` to change spacing at a breakpoint.

```tsx
<div className="grid p-md gap-sm">Your content</div>
```

The Tailwind entry includes the custom properties. In plain CSS, use
`gap: var(--space-sm)` or override `--space-sm` on a wrapper to change that
named step for its descendants. Use a named token for dimensions and offsets
where it fits, such as `width: var(--space-xl)`. For a fixed measurement above
the scale, use an explicit pixel value such as `width: 288px` in CSS or
`w-[288px]` in Tailwind. The named defaults
use `rem` and range from 2px to 64px at a 16px root font size.

Use `max-w-lg` for a width cap of `--space-lg` (24px by default). Customize
the maximum width of Dialog and Drawer through `--dialog-width`.

Button uses `--space-md` for horizontal padding and `--space-xl` for its 32px
default height. The `sm` size is 28px at the default `--spacing-unit`.
Numeric utilities such as `p-4` use `--spacing-unit`. Use `p-md` to apply an
override of `--space-md`.

See the
[spacing catalog](https://elegant-hotteok-cbb834.netlify.app/?path=/story/design-tokens--spacing)
for the full scale.

## Development

Use Node 24 and the committed npm lockfile:

```bash
nvm use
npm ci
npm run storybook
```

Storybook runs at [localhost:6006](http://localhost:6006). Run `npm run check`
for project validation, then `npm run test:browser` for Playwright checks.

For repeatable palette, contrast, and theme validation, see the
[theme audit runbook](docs/theme-audit.md) and run `npm run audit:themes`.

See [Contributing](CONTRIBUTING.md) for build commands, Netlify hosting, upstream
sources, and release guidance.

## License

[MIT](LICENSE) © 2026 Carlos Contreras. See
[Third-party notices](THIRD_PARTY_NOTICES.md) for upstream attribution.
