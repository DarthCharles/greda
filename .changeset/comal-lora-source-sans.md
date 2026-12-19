---
"@darthcharles/greda": minor
---

Comal now uses Lora for headings and Source Sans 3 for body text and controls,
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
