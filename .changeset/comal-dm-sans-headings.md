---
"@darthcharles/greda": minor
---

Comal headings now use DM Sans instead of Fraunces, so the theme uses one font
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
