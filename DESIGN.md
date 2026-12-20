---
name: Greda
description: Flat surfaces, clear titles, and one decisive color for a themeable React library.
colors:
  primary: "hsl(220 80% 45%)"
  primary-hover: "hsl(220 80% 38%)"
  white: "hsl(0 0% 100%)"
  black: "hsl(222 47% 11%)"
  gray-50: "hsl(220 20% 99%)"
  gray-100: "hsl(220 20% 94%)"
  gray-200: "hsl(220 15% 50%)"
  gray-500: "hsl(220 10% 39.5%)"
  gray-600: "hsl(220 15% 36%)"
  gray-800: "hsl(222 20% 18%)"
  gray-900: "hsl(222 30% 9%)"
  secondary: "hsl(220 20% 94%)"
  tertiary: "hsl(214 100% 96.863%)"
  accent: "hsl(220 30% 89%)"
  destructive: "hsl(0 72% 43%)"
  warning: "hsl(39 94% 53%)"
  info: "hsl(200 86% 29%)"
  success: "hsl(147 62% 27%)"
typography:
  display:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(2.25rem, 4.8vw, 3.5rem)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "clamp(1.75rem, 3vw, 2.25rem)"
    fontWeight: 500
    lineHeight: 1.2
  title:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 500
    lineHeight: 1.2
  body:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "system-ui, -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.5
rounded:
  sm: "4.8px"
  md: "8px"
  lg: "12px"
  full: "9999px"
spacing:
  3xs: "2px"
  2xs: "4px"
  xs: "8px"
  sm: "12px"
  md: "16px"
  lg: "24px"
  xl: "32px"
  2xl: "48px"
  3xl: "64px"
components:
  button-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "32px"
  button-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  button-secondary:
    backgroundColor: "{colors.secondary}"
    textColor: "{colors.black}"
    rounded: "{rounded.md}"
    height: "32px"
  button-small:
    padding: "8px 12px"
    height: "28px"
  input:
    backgroundColor: "{colors.gray-50}"
    textColor: "{colors.black}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
    height: "32px"
  card:
    backgroundColor: "{colors.gray-50}"
    textColor: "{colors.black}"
    rounded: "{rounded.lg}"
    padding: "24px"
  tab-active:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.white}"
    rounded: "{rounded.md}"
    padding: "4px 12px"
---

# Design System: Greda

## Overview

**Creative North Star: "Editorial Precision"**

Greda reads like a well-set page: titles carry the hierarchy, fine lines organize
the content, and one strong color marks what matters. Components sit flat on the
page. Depth appears only when something floats above it.

The base theme is neutral so applications can bring their own identity. Comal,
Cobalto, Matrix, La Viuda, Workbench, and Ledger change palette, typography,
shape, and focus geometry. They do not change how components are built, how
selection looks, or where shadows appear.

The values in this file describe the base light theme. `src/styles/tokens.css` and
`src/styles/themes/` are the source of truth for every theme and scheme.

**Key Characteristics:**

- Flat resting surfaces separated by fine borders
- Titles clearly larger than the text they introduce
- Primary color reserved for the main action, selection, and focus
- Compact, aligned controls
- The same structure in every theme, light and dark

## Colors

A cool neutral palette with one saturated blue. Components use semantic roles, so
a theme can replace every value below without touching them.

### Primary

- **Signal Blue** (`primary`): main actions, selected states, focus rings, and
  action text. `primary-hover` is its hover state.

### Secondary

- **Quiet Fill** (`secondary`): secondary buttons and tracks such as DateStrip.
- **Passing Blue** (`accent`): hover and the highlighted row in a menu or list.

### Tertiary

- **Pale Sky** (`tertiary`): tinted panels that set a section apart.

### Neutral

- **Page White** (`white`): the page and dialogs.
- **Raised White** (`gray-50`): cards, fields, popovers, and menus.
- **Ink** (`black`): primary text and the inverse surface used by tooltips.
- **Text Grays** (`gray-600`, `gray-500`): secondary and muted text.
- **Line Gray** (`gray-200`): borders of cards, fields, and separators.
- **Track Gray** (`gray-100`): muted surfaces such as the Tabs rail.
- **Night Surfaces** (`gray-900`, `gray-800`): page and raised surfaces in dark
  mode.

### Status

- `destructive`, `warning`, `info`, and `success` communicate meaning only. Pair
  them with text or an icon.

### Named Rules

**The One Signal Rule.** Primary marks the main action, the current selection, or
focus. It is never decoration.

**The Selection Is Not Hover Rule.** Selected uses primary. Highlighted uses
accent. In a menu, the primary marker stays with the chosen value while the accent
row follows the pointer or keyboard.

**The Palette Boundary Rule.** Themes change `--base-*` values. Components use
semantic roles and never contain literal or theme-specific colors.

## Typography

**Display Font:** the theme's heading font (system UI in the base theme)
**Body Font:** the theme's sans font (system UI in the base theme)

**Character:** Plain and direct at small sizes, with hierarchy carried by scale.
Themes supply the voice: Lora with Source Sans 3 in Comal, monospace in
Matrix, Poppins in Workbench.

### Hierarchy

- **Display** (500, 36–56px, 1.1): page openings.
- **Headline** (500, 28–36px, 1.2): page sections. This is Greda's `text-title`
  role at its full size.
- **Title** (500, 20px, 1.2): Card, Dialog, and Drawer titles. This is Greda's
  `text-subtitle` role. It keeps the theme's title typography at a fixed size.
- **Body** (400, 16px, 1.5): reading text. Components use 14px or 13px.
- **Label** (500, 13px, 1.5): field labels, buttons, and tabs.

Captions and eyebrows use 12px.

### Named Rules

**The Fixed Panel Title Rule.** Titles inside panels use `text-subtitle`. The
title role's fluid size follows the viewport, not the panel, and is too
large for a narrow card.

**The Compact Notice Rule.** Toast titles stay at label size. A notification is
read in passing and is not a panel.

## Layout

Spacing follows a 4px unit and named steps from 2px to 64px. Panels use 24px of
padding. Related controls sit 8px apart. Space between groups should be larger
than space inside them.

Standard controls are 32px tall, so buttons, fields, and icon buttons align in a
row. Small buttons are 28px and large buttons 48px. Components follow the width of
their container. Dialogs and drawers stop at 520px and stay inside the viewport
with their own scrolling. Text in Input, Textarea, and Combobox is 14px, and 13px from the
`md` breakpoint.

## Elevation & Depth

Resting elements are flat. A border or a change of surface separates them. Shadows
belong to layers that float above the page.

### Shadow Vocabulary

- **Floating** (`0 8px 24px`, ink at 12%): menus, popovers, and select lists.
- **Modal** (`0 24px 70px`, ink at 24%): dialogs, drawers, and toasts.

### Named Rules

**The Floating Only Rule.** If an element does not float above the page, it has no
shadow. Tooltips are the exception among floating layers: their inverse fill is
enough.

## Shapes

Corners are gently rounded: 8px for controls, 12px for panels, and about 5px for
small marks. Radios and status dots are circles. Borders are 1px.

Each theme sets its own radius. Cobalto and Matrix are square, and Comal is the
roundest, with 24px panels. Use radius tokens so shapes follow the theme.

## Components

### Buttons

- **Shape:** gently rounded (8px), flat, 32px tall.
- **Primary:** solid primary with inverse text. One per group of actions.
- **Secondary:** quiet fill with a visible border, so it stays recognizable on a
  card. Hover changes to accent with a primary border.
- **Outline, ghost, and link:** progressively quieter alternatives.
- **Hover / Focus:** a 150ms color change, a 1px press, and an offset focus ring.
- **Loading:** sets `aria-busy` and disables the button.

### Chips

- **Badge:** small, flat, and static. Seven variants carry meaning through color.
- **Toggle:** solid primary when on, accent on hover.

### Cards / Containers

- **Corner Style:** 12px.
- **Background:** raised surface with a 1px border and no shadow.
- **Internal Padding:** 24px.
- **Title:** 20px in the theme's title typography.

### Inputs / Fields

- **Style:** raised surface, 1px border, 8px corners. Input, Textarea, Select, and
  Combobox share this treatment.
- **Focus:** offset primary ring. An open Combobox keeps its ring flush so the list
  does not cover it.
- **Error / Disabled:** a destructive border for invalid, half opacity for
  disabled. Always explain an error in text.
- **Checkbox and Radio:** solid primary when selected.

### Navigation

- **Tabs:** a muted rail with a solid primary active tab.
- **DateStrip:** seven aligned days. The selected day uses the same primary pair.
- **IndexRail:** a compact alphabet of equal-size marks. Available letters use the
  text color, unavailable letters are muted, and only the current letter uses the
  primary pair.

### Menus and Lists

Dropdown, Select, and Combobox lists share a raised floating panel. Accent follows
the pointer or keyboard. A small primary marker shows the selected value.

### Toast

The title and dismiss button share the first row. The description sits on the left
of the second row with the action on its right. The layout stays the same in every
theme and for default and destructive toasts.

### Focus

Every control shows visible focus. Most use a ring with the theme's focus width, and
IndexRail links keep the browser's outline. The ring is separated from
the control when there is room. In tight rows it uses a smaller offset or moves
inside, so neighbors and popups never cover it.

## Do's and Don'ts

### Do:

- **Do** use semantic roles for color, type, spacing, and shape.
- **Do** keep one primary action in each group.
- **Do** check changes in the base theme and all six brand themes, light and dark.
- **Do** keep text at 4.5:1 contrast or better on every surface it can sit on.
- **Do** check focus next to popups, inside scroll areas, and at 320px. Cobalto and
  La Viuda have the widest rings.
- **Do** use `className` on a component only for layout and position. Change its look
  through theme tokens, or in the component itself.

### Don't:

- **Don't** add shadows to buttons, cards, badges, or fields.
- **Don't** use accent for selection, or a primary fill to show hover on an
  unselected control.
- **Don't** add theme-specific tokens or literal colors to components.
- **Don't** use the fluid title size inside cards, dialogs, or drawers.
- **Don't** rely on color, a tooltip, or a toast as the only way to communicate a
  critical error.
