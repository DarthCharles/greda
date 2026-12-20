---
"@darthcharles/greda": minor
---

Update the default look of five components. Props and exports are unchanged.

- **Button and Item:** links rendered with `asChild` are not underlined at rest,
  even when the app underlines links. The `link` Button still underlines on hover.
- **ItemSeparator:** a lighter line that stays visible on pages and cards in both
  color schemes.
- **CardFooter:** a `--space-sm` gap between its children, which wrap when space
  is limited.
- **RadioGroup:** `orientation="horizontal"` arranges the options in a row that
  wraps. It previously changed only the arrow keys and kept the options stacked.
