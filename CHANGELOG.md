# @darthcharles/greda

## 5.9.0

### Minor Changes

- 195cd2f: Add `icon-sm` and `icon-lg` to `Button` and `buttonVariants`. The square icon sizes `icon-sm`, `icon`, and `icon-lg` match the heights of `sm`, `default`, and `lg`, respectively.

## 5.8.0

### Minor Changes

- 27880b0: Add `Tabs stableHeight` to reserve the tallest panel's height and keep inactive content mounted and inert. Add `Item inset="flush"` to align row content with its surrounding column while preserving the interactive row treatment. Add `Drawer fixedHeight` for bottom drawers that keep their height as content changes.

## 5.7.0

### Minor Changes

- 6de6474: Input: textAlign and tabular-numeral options

  Use `textAlign` to align the value to the start, center, or end of the field and
  `numeric` to opt into tabular numerals. Existing inputs keep their default
  start alignment and font settings.

## 5.6.2

### Patch Changes

- 7d28458: Resolve every Radix dependency to one copy of Radix's shared internals. Greda
  5.6.1 installed two versions of `@radix-ui/react-dismissable-layer` (and of
  focus scope, portal, presence, and others): DropdownMenu used one copy and
  Dialog, Drawer, Popover, Select, Toast, and Tooltip the other. A DropdownMenu
  opened inside a Dialog or Drawer did not see the overlay's layer, so Escape
  closed both. Escape now closes only the menu and returns focus to its trigger;
  a second Escape closes the overlay. The Radix dependency ranges
  now start at a single, matching release set; props and exports are unchanged.
  Remove any `onEscapeKeyDown` workaround added to keep an overlay open while a
  nested menu closes.

## 5.6.1

### Patch Changes

- ce8494c: Expand the touch targets of compact buttons, Select triggers, Toast actions,
  and the built-in Dialog close button on coarse pointers without changing their
  visual size or layout. Button supports the expanded target across variants,
  including links rendered with `asChild`.

## 5.6.0

### Minor Changes

- 6556db1: Update the default look of five components. Props and exports are unchanged.

  - **Button and Item:** links rendered with `asChild` are not underlined at rest,
    even when the app underlines links. The `link` Button still underlines on hover.
  - **ItemSeparator:** a lighter line that stays visible on pages and cards in both
    color schemes.
  - **CardFooter:** a `--space-sm` gap between its children, which wrap when space
    is limited.
  - **RadioGroup:** `orientation="horizontal"` arranges the options in a row that
    wraps. It previously changed only the arrow keys and kept the options stacked.

## 5.5.0

### Minor Changes

- a3770e5: `ItemGroupHeader` now shows a compact `bg-muted` band by default, with `py-2xs`
  instead of `py-xs`. A `sticky` header keeps this band instead of using the page
  background. If you added `bg-muted py-2xs` through `className`, remove those
  classes.

## 5.4.0

### Minor Changes

- 3b70f6b: Comal now uses Lora for headings and Source Sans 3 for body text and controls,
  instead of DM Sans for both. Heading sizes, weights, and tracking stay the same.
  Source Sans 3 looks slightly smaller than DM Sans at the same size. Other themes
  look the same.

  Load both fonts in your app, for example with Fontsource:

  ```tsx
  import "@fontsource-variable/lora";
  import "@fontsource-variable/source-sans-3";
  ```

  Without them, Comal falls back to the browser's serif and sans-serif fonts. To
  keep DM Sans, leave it loaded and set it on your theme boundary:

  ```css
  [data-theme="comal"] {
    --font-sans: "DM Sans Variable", "DM Sans", sans-serif;
    --font-heading: var(--font-sans);
  }
  ```

## 5.3.0

### Minor Changes

- be0004e: Comal headings now use DM Sans instead of Fraunces, so the theme uses one font
  family. Headings are semibold with -0.02em tracking and keep one size at every
  viewport width: 36px for `text-display` and 28px for `text-title`. Card, Dialog,
  and Drawer titles stay at 20px and take the new font, weight, and tracking. Other
  themes look the same.

  You can remove Fraunces from your app if only Comal used it. To keep it for
  headings, leave it loaded and set it on your theme boundary:

  ```css
  [data-theme="comal"] {
    --font-heading: "Fraunces Variable", "Fraunces", serif;
  }
  ```

  Add `text-subtitle`, a 20px heading style one step below `text-title`. It follows
  the title role's family, weight, line height, and tracking. Customize it with
  `--type-subtitle-family`, `-size`, `-weight`, `-leading`, and `-tracking`.

  Card, Dialog, and Drawer titles now use this role. If you set `--type-title-*`
  directly on one of these components instead of on the theme boundary, set the
  matching `--type-subtitle-*` token there too.

## 5.2.0

### Minor Changes

- 44e046f: `IndexRail` now marks the section in view and jumps to it without extra code.
  Point each `IndexRailItem` to a section `id`; the rail follows page scrolling or
  a scrolling list. Taps and drags no longer change the URL or browser history.
  Pressing Enter on a mark still follows its link.

  Rails that set `active` or call `event.preventDefault()` in `onClick` keep their
  current behavior. To keep a rail without an active mark, set `active={false}` on
  every item.

### Patch Changes

- a8c9768: `Input`, `Textarea`, and `ComboboxInput` now use text of at least 16px on touch
  devices, so Safari on iOS no longer zooms the page when a field receives focus.
  Text size is unchanged when the primary pointer is a mouse or trackpad.

  If you set a field's text size with `className`, add the same utility with the
  `pointer-coarse:` variant to apply it on touch devices.

## 5.1.0

### Minor Changes

- 1b41d04: Add `sticky` to `ItemGroupHeader`. The header stays at the top of its scroll area
  until its group ends. It uses the page background by default; pass a `bg-*` class
  when the list sits on another surface.

### Patch Changes

- 1b41d04: Give `IndexRail` marks one size and the theme's small radius, so the active mark
  no longer changes shape with each letter. Available marks use the text color with
  an accent hover, and only the active mark uses the primary color pair.

  Marks have more space between them. A 26-letter rail is 520px tall instead of
  about 390px at default spacing, so check rails in short containers.

## 5.0.0

### Major Changes

- 8d0a125: Greda 5 redesigns the shared components around flat surfaces, clearer titles,
  and one treatment for selection and focus. Props, exports, variants, and token
  names are unchanged. Sizes, shadows, the Toast layout, and one base color value
  change, so review screens and visual snapshots when you upgrade.

  ### What changed

  - **Elevation:** Button, Badge, Card, Tabs, form fields, Checkbox, Radio, and
    DateStrip no longer have shadows at rest. Menus, popovers, dialogs, drawers,
    and toasts keep theirs.
  - **Button:** `size="sm"` is 28px tall instead of 32px at default spacing.
    `secondary` has a visible border and uses the accent fill on hover.
  - **Titles:** `CardTitle`, `DialogTitle`, and `DrawerTitle` use the theme's title
    typography at `--font-size-lg` (20px by default). Card titles were 14px.
  - **Selection:** the active Tab, the selected radio, and the selected markers in
    DropdownMenu, Select, and Combobox use the primary color pair.
  - **Focus:** rings on buttons, fields, Checkbox, Radio, Toggle, Collapsible, and
    Toast controls are offset by `--focus-offset`. DateStrip uses a 1px offset,
    Item draws its ring inside the row, and an open Combobox keeps its ring flush.
  - **Toast:** the title and dismiss button share the first row. The description
    and action share the second. Root padding is even on all sides.
  - **Base theme:** `--base-gray-50` is `220 20% 99%` instead of `220 15% 96%`. Light
    cards, fields, and popovers are near-white. The six brand themes define their
    own value and keep it.

  The focus ring on a destructive `ToastAction` is now visible. It previously
  matched the toast's background.

  ### Migrate

  Most apps need no code changes. To keep the previous appearance in a specific
  place, pass these classes:

  | Component                                  | Previous appearance                                                                                           |
  | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------- |
  | Small Button                               | `className="h-xl"`                                                                                            |
  | Button, Card, default or destructive Badge | `className="shadow"` (`shadow-sm` for destructive, outline, and secondary buttons)                            |
  | Secondary Button                           | `className="border-transparent shadow-sm hover:border-transparent hover:bg-secondary/80"`                     |
  | Input, Textarea, SelectTrigger             | `className="shadow-sm"`                                                                                       |
  | CardTitle                                  | `className="text-sm"` for a compact title                                                                     |
  | TabsTrigger                                | `className="data-[state=active]:surface-primary data-[state=active]:text-primary data-[state=active]:shadow"` |

  To restore the previous base surface across an app, set the token after Greda's
  CSS import:

  ```css
  :root {
    --base-gray-50: 220 15% 96%;
  }
  ```

  Check these cases while upgrading:

  - Custom styles that read `--base-gray-50` directly, including in dark mode
    without a brand theme. They now receive a near-white value.
  - Toasts with custom flex, spacing, or padding classes. The root is now a grid.
    A `div` that directly wraps the title and description joins that grid, so its
    own layout classes no longer apply.
  - Dense toolbars and rows that depend on the 32px height of small buttons.
  - Long card titles in narrow containers.

## 4.1.1

### Patch Changes

- 2895d5a: Comal no longer reads as brown. In both color schemes, neutrals move from
  warm brown to near-neutral charcoal and stone, the background becomes a
  cleaner cream, and the primary becomes a redder terracotta (light
  `13 64% 37%`, hover `13 64% 32%`; dark `14 56% 68%`, hover `14 56% 75%`).
  Destructive shifts toward crimson to stay distinct from the primary. Token
  names and formats are unchanged, and all text roles meet 4.5:1 on every
  Comal surface in both schemes. Apps that hard-code Comal colors, or compare
  against them, should update those values.

## 4.1.0

### Minor Changes

- 5b1f788: Comal dark mode uses a reworked, muted palette. The primary is a soft clay
  (`16 42% 72%`, hover `16 42% 78%`) instead of saturated peach, and keeps dark
  `--primary-foreground`. Neutrals share one warm hue; secondary, tertiary, and
  accent surfaces are spaced so hover feedback stays visible; destructive,
  warning, info, and success are desaturated pastels. All text roles meet 4.5:1
  on every Comal dark surface.

## 4.0.0

### Major Changes

- 78f6ad1: Greda 4 requires Tailwind CSS 4.3 or later within version 4. The required peer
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

## 3.4.0

### Minor Changes

- 257cebb: Add `DateStrip` for selecting or navigating between dates in a tinted track with large heading-font numerals and a raised selection. It provides an action-colored today outline, markers, locale-aware labels, and styling hooks for each part.

  Add `IndexRail` for jumping through long grouped lists. Its compact column uses action-colored marks and a filled pill for the active mark. A tap activates its link once, and vertical scrubbing continues when the pointer drifts sideways. Links also work from the keyboard.

- f08ce31: Add `Skeleton` for loading placeholders and `DropdownMenu` for overflow and action menus, with a `container` prop for scoped themes and a destructive item variant.
- 7032a16: Add `Toggle` and `ToggleGroup` for pressed buttons and filter chips, `Separator`, and `Item` with `ItemGroup` and `ItemGroupHeader` for scannable lists with headed groups.

## 3.3.0

### Minor Changes

- 6d6c3f4: Add warning, info, and success colors to the base palette with light and dark defaults, matching foregrounds, and Tailwind utilities. Use the new `warning`, `info`, and `success` variants on `Badge` or with `badgeVariants`.

  Comal, Cobalto, Matrix, La Viuda, Workbench, and Ledger each have their own status colors in light and dark mode.

## 3.2.1

### Patch Changes

- Use the shared palette and typography roles throughout Ledger and Workbench.

  Migration required for consumers that reference the four removed theme tokens.

  - Ledger uses peach for `--base-accent` in both schemes. Replace references to `--ledger-peach` with the shared accent role for interaction backgrounds and the appropriate foreground for text and icons.
  - Replace `--workbench-syntax-keyword` and `--workbench-syntax-type` with existing text roles or component variants. Replace `--workbench-font-code` with a shared typography role such as `text-label` for labels and numeric details.

## 3.2.0

### Minor Changes

- 15e153e: Add Ledger, an optional theme with warm paper, navy, peach accents, and coordinating dark colors. Import `@darthcharles/greda/themes/ledger.css` and use `data-theme="ledger"`. Storybook includes a monthly summary recipe.

## 3.1.1

### Patch Changes

- 8999e0b: Use native backdrops by default for supported modal Dialog and Drawer instances launched in standalone mode on iOS and iPadOS. Regular browser tabs still default to the fixed backdrop. Set `nativeBackdrop` to `true` or `false` to override the default. Nested Greda overlays portal into the native dialog so they can render above the panel.

## 3.1.0

### Minor Changes

- f2d179f: Restore the optional `DrawerHandle` for swipe dismissal. Render it without children to show a visible grip. Set `nativeBackdrop` on `DrawerContent` or `DialogContent` to opt into an HTML dialog’s modal scrim for installed iOS web apps.

## 3.0.0

### Major Changes

- 4025910: Remove swipe dismissal and the `DrawerHandle` export. Remove standalone grips
  and replace any `DrawerHandle` wrappers with a `DrawerHeader` or a plain
  `div`. Include a visible `DrawerClose` control with an accessible name.

### Patch Changes

- 4025910: Apply precompiled hover styles only when the primary pointer supports fine hover,
  so touch-only devices keep their default appearance.

## 2.2.0

### Minor Changes

- 6ef76d5: Add a Drawer with swipe-to-dismiss, four opening directions,
  accessible dialog behavior, and support for scoped themes.

### Patch Changes

- 64f2d23: Refresh Comal's dark palette with warm charcoal surfaces, cream text, peach-clay
  actions, and olive tertiary surfaces. Use lighter clay for action text to keep
  it readable on the olive surface.

## 2.1.0

### Minor Changes

- 4b3af17: Add Workbench, an optional IDE-inspired theme with slate-blue surfaces, amber actions, and syntax colors. Import `@darthcharles/greda/themes/workbench.css` and set `data-theme="workbench"` for the default dark palette or add `data-color-scheme="light"` for the light palette. Storybook includes a cinema program recipe.

## 2.0.0

### Major Changes

- 315cf52: Migrate component spacing, dimensions, and offsets to the named scale. Some defaults change as values snap to the nearest named step. Update component overrides from numeric tokens to the named step the component uses. For example, override `--space-md` for Button’s horizontal padding and `--space-xl` for its default height.

  Remove the 19 deprecated numeric `--space-*` custom properties and their Tailwind 4 aliases from the CSS exports. Replace references such as `var(--space-4)` with `var(--space-md)`. Numeric utilities such as `p-4` still use `--spacing-unit` when compiled with Greda’s Tailwind 4 token import. See the README for the token migration map.

  `max-w-lg` now resolves to `--space-lg` in the precompiled and Tailwind 4 builds. Use `--dialog-width` to customize Dialog, or `max-w-[var(--dialog-width)]` when applying the same cap to other elements in a Tailwind build.

### Minor Changes

- 88d0a96: Extend the named spacing scale to sizing, positioning, and other spacing-based Tailwind utilities in the precompiled stylesheet. Classes such as `size-md`, `h-xl`, and `-translate-y-xs` use the same named tokens as the Tailwind 4 integration. Greda's `cn` helper merges these classes with numeric and arbitrary overrides.
- d0dcaa2: Add nine named spacing tokens from `--space-3xs` to `--space-3xl`. Use them in plain CSS or with padding, margin, and gap utilities such as `p-md`, `-mt-xs`, and `gap-sm`. The utilities ship in the precompiled stylesheet and are available through the Tailwind 4 token import.

## 1.6.0

### Minor Changes

- 3c20abd: Add RadioGroup and RadioGroupItem with public prop types, Radix keyboard navigation, controlled and uncontrolled selection, native form support, and themed focus, disabled, and validation styles.
- f292c57: Add Collapsible, CollapsibleTrigger, and CollapsibleContent with public prop types, controlled and uncontrolled disclosure state, keyboard interaction, disabled support, and Button composition through asChild.

### Patch Changes

- d406b73: Use the existing surface-raised background for Input, Textarea, SelectTrigger, ComboboxInput, Checkbox, and RadioGroupItem across all themes. Preserve checkbox checked and indeterminate fills, existing borders, focus, disabled, and invalid states, with no palette changes.

## 1.5.1

### Patch Changes

- f0ddaac: Rebalance Comal's entire neutral palette, including white, black, every gray shade, and secondary controls, toward warm ivory, tan stone, and charcoal in both color schemes. Lighter surfaces and less saturated neutrals reduce the brown cast while a soft tan undertone, terracotta actions, clay interaction fills, sage accents, and typography preserve the theme's identity. Consumers using the Comal theme will see the updated colors without changing imports or token names.

## 1.5.0

### Minor Changes

- 4349a97: Expose Lucide icons and types through `@darthcharles/greda/icons`, preserving
  native SVG props, refs, and tree shaking without a separate consumer dependency.
  Add an Iconography guide with common icons, sizing, stroke, and accessible
  composition examples.

## 1.4.3

### Patch Changes

- a715c85: Fix field-border and supporting-surface text contrast in Base, Cobalto, Matrix, and La Viuda in light and dark schemes. Preserve the light neutral palettes' tonal ordering and explicitly retain readable dark supporting text. Token names, theme attributes, and component APIs remain compatible; affected palettes render stronger borders and adjusted text/action colors.

  The Matrix composition recipe now respects the selected light/dark scheme.

- eff3c6b: Separate Comal's sage supporting panels, warm neutral secondary controls, and clay interaction fills. Give Cobalto a stronger blue interaction fill while retaining readable supporting text, errors, and borders. Preserve existing token names and APIs. Extend the saved theme audit with rendered hover-feedback checks and an interactive role preview for reviewing visual hierarchy.
- a715c85: Fix Comal text, field-border, and button hover contrast across light and dark supporting surfaces, and restore the light gray palette's tonal ordering. Remove hover background changes from noninteractive Badge variants so status text retains its contrast. Existing theme attributes, tokens, and component props remain compatible.

## 1.4.2

### Patch Changes

- f04aeac: Lighten Comal's light-mode primary and hover colors toward terracotta inspired by Mexican cazuelas, preserving contrast with cream labels.

  Change Comal's tertiary surface from amber to pale sage in light mode and muted olive in dark mode. Keep tertiary surface and interaction accent tokens independently customizable.

  Soften Comal's light-mode secondary color to sage so supporting badges and buttons have less visual weight while retaining readable dark text.

## 1.4.1

### Patch Changes

- 2b0f08d: Give the default Base theme a distinct hover and focus accent in both light and
  dark modes. Secondary controls keep their existing neutral surfaces, while
  interactive highlights use a separate blue-gray shade. Token names and role
  assignments remain unchanged.
- 2b0f08d: Give Comal's accent its own green shade in light and dark modes, distinct from
  secondary controls. Hover and focus backgrounds now provide a separate visual
  cue while secondary buttons and badges retain their moss-green surfaces.
- 2b0f08d: Separate La Viuda's hover and focus accent from its secondary surface in both
  light and dark modes. Secondary controls retain their existing soft green;
  interactive highlights now use a distinct green shade.

## 1.4.0

### Minor Changes

- e10dc55: Add the optional La Viuda theme with cream surfaces, chile-red actions, soft
  greens, Geist font references, modest corners, and a complementary dark palette.
  Import `@darthcharles/greda/themes/la-viuda.css` after Greda styles and select
  `data-theme="la-viuda"` with a color scheme on the same boundary. Font loading
  remains the consuming application's responsibility.

  Add a fictional ranch composition recipe, translate Comal and Cobalto examples
  into English, and standardize all recipe guides around theme character, setup,
  full example source, interaction guidance, and scoped themes. Page examples include a few contextual controls. Palettes remain
  in the Tokens catalog.

### Patch Changes

- e10dc55: Refine Comal into a more earthy palette: clay-colored backgrounds, sienna-brown
  actions, amber surfaces, moss-green glaze accents, and dark fired-clay surfaces inspired by
  Mexican cazuelas de barro.
  Typography, shape, token names, and role assignments remain the same. This
  intentionally changes the preset's appearance; applications requiring the former
  palette can retain it through their own `--base-*` color overrides.

## 1.3.1

### Patch Changes

- 13c0422: Fix Button and buttonVariants resizing when changing variants. Previously
  borderless auto-width buttons may be approximately 2px wider; fixed-size buttons
  retain their existing bounds.

  Buttons with aria-pressed, whether true or false, no longer animate selection
  changes or move while pressed. Ordinary action-button feedback, popup-trigger
  exclusions, and reduced-motion behavior are preserved. No prop migration is
  required; use aria-pressed for toggle controls.

## 1.3.0

### Minor Changes

- 55d0782: Add the optional Matrix theme with green light and dark palettes, system monospace typography, and square controls. Import `@darthcharles/greda/themes/matrix.css` and select `data-theme="matrix"` with an explicit color scheme. Includes a terminal-inspired Storybook recipe.
- d95e035: Add a composable Combobox with local filtering, externally controlled remote results, and optional synchronous or asynchronous option creation. Includes keyboard navigation, form submission and validation, scoped theme portals, and customizable loading/error states. Uses existing Radix and React dependencies and preserves the Select API.

  Keep filtered results stable during popup dismissal so clearing the search does not flash the full option list during the closing animation.

## 1.2.0

### Minor Changes

- a8a579e: Add a popover adapted from shadcn/ui New York and built on Radix, with composable trigger, anchor, content, and close components, controlled or uncontrolled state, collision-aware placement, accessible focus management, reduced-motion-aware animations, and scoped portal support.

## 1.1.0

### Minor Changes

- f956784: Add the optional `themes/cobalto.css` export with scoped light/dark palettes,
  Arial/Helvetica typography, and square corners. Keep the default theme neutral.
  Include Storybook selection and a complete editorial composition recipe.

  Export the existing Comal palette as `themes/comal.css`, shared with Storybook.
  Font loading remains optional and belongs to the consuming application.
  Include a Comal composition recipe with a responsive fictional workshop page,
  font setup and copyable Tailwind JSX. Both recipes use consumer-generated
  Tailwind utilities rather than separate layout stylesheets.

- f956784: Add shared display, title, body, label, caption and eyebrow typography utilities
  with themeable tokens. Ship them in compiled CSS and the Tailwind 4 token
  integration, preserving size utilities and independent text colors. Update class
  merging, token previews and both theme recipes to use the shared roles.

## 1.0.0

### Major Changes

- 2a241cd: Introduce a generic base palette: primary, primary-hover, secondary, accent,
  destructive, white, black, and eight selected gray steps. Consumers override only
  `--base-*` colors. Greda owns independent surface, text, border, and component
  role assignments, rebinding them at root, theme, and scheme boundaries so scoped
  base overrides work without consumer role declarations.

  Generate category utilities for compiled CSS and Tailwind 4, including opacity
  and state variants, and merge surface/background overrides through `cn`. Comal
  uses the same base names; no brand- or hue-specific color variables are exposed.

  Breaking changes: `text-primary`, `text-secondary`, `text-muted`,
  `border-primary`, and `border-secondary` now use category roles rather than the
  identically named action color. Use `text-action` / `border-action` for actions.
  Migrate theme color overrides to `--base-*` (for example, `--primary` to
  `--base-primary`); component tokens remain as derived values. Consolidating the
  neutral palette changes some surface and foreground defaults. Tooltip uses
  inverse surface/text roles.

  Document base-only theming and migration. Organize Storybook into an Overview,
  Base colors, Color roles, and focused foundation pages. Put brand/state colors
  before neutrals and show role assignments in tables with live examples. Keep
  internal component aliases out of the catalog. Add browser coverage for
  base-only root/scoped overrides, themes, opacity, states, and responsive utilities.

  Consolidate Introduction into one Getting started guide with an embedded live
  component example, focused setup/theming instructions, and expandable optional
  setup and migration details. Preserve the component preview story ID, disable
  duplicate autogenerated Introduction docs, and update guide links.

### Minor Changes

- 827a509: Add the surface-tertiary role and utility, derived from an independently
  overridable --base-tertiary color. Base uses soft blue, while Comal uses light
  green, with darker counterparts for both themes. Tertiary-specific customization
  uses --base-tertiary instead of --base-accent, leaving accent and hover colors
  independent. Include compiled state utilities, Tailwind 4 integration, background
  class merging, and a Color roles example.

## 0.2.0

### Minor Changes

- BREAKING: Replace the `ds-` utility prefix with standard Tailwind class names
  throughout components, variant helpers, compiled CSS, and `cn` conflict resolution.
  Greda and consuming applications now use the same classes and CSS tokens.

  Migrate consumer class names and selectors: `ds-bg-primary` becomes `bg-primary`,
  `hover:ds-bg-primary-hover` becomes `hover:bg-primary-hover`, and `-ds-mx-1`
  becomes `-mx-1`. Existing `ds-*` classes are no longer generated or merged.
  Component props, exports, and token names and formats are unchanged.

  The stylesheet now guarantees background, text, and border utilities for every
  semantic color, including hover, focus, and focus-visible variants. These class
  names are global and can overlap with application utilities; align the app's
  Tailwind theme with Greda's CSS variables and review matching class names when
  upgrading. Global preflight remains disabled and baseline/variable initialization
  remains scoped to `.comal-ui`.

  The `tokens.css` export now includes a Tailwind 4 theme. Import it after
  `@import "tailwindcss"` in the consuming app's CSS entry point to generate
  token-based utilities without copying configuration. When using Greda components
  too, import `styles.css` into `layer(components)` before the token import and
  remove any JavaScript import of the same component stylesheet. Responsive and
  opacity variants generated by the app can then override component styles.

  Runtime CSS variables remain available without Tailwind. The package still builds
  its own component CSS with Tailwind 3; Tailwind 4 is only needed in consumer apps
  using the CSS theme integration. A shared mapping now drives the packaged color
  safelist and Tailwind 4 aliases instead of maintaining a separate list of classes.
