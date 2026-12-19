---
"@darthcharles/greda": major
---

Greda 5 redesigns the shared components around flat surfaces, clearer titles,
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

| Component | Previous appearance |
| --- | --- |
| Small Button | `className="h-xl"` |
| Button, Card, default or destructive Badge | `className="shadow"` (`shadow-sm` for destructive, outline, and secondary buttons) |
| Secondary Button | `className="border-transparent shadow-sm hover:border-transparent hover:bg-secondary/80"` |
| Input, Textarea, SelectTrigger | `className="shadow-sm"` |
| CardTitle | `className="text-sm"` for a compact title |
| TabsTrigger | `className="data-[state=active]:surface-primary data-[state=active]:text-primary data-[state=active]:shadow"` |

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
