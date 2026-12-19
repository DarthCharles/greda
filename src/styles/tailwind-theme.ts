// Complete typographic roles shared by the Tailwind utilities and token catalog.
export const typographyRoles = {
  "text-display": "display",
  "text-title": "title",
  "text-subtitle": "subtitle",
  "text-body": "body",
  "text-label": "label",
  "text-caption": "caption",
  "text-eyebrow": "eyebrow",
} as const;

export const typographyUtilities = Object.fromEntries(
  Object.entries(typographyRoles).map(([utility, role]) => [utility, {
    fontFamily: `var(--type-${role}-family)`,
    fontSize: `var(--type-${role}-size)`,
    fontWeight: `var(--type-${role}-weight)`,
    lineHeight: `var(--type-${role}-leading)`,
    letterSpacing: `var(--type-${role}-tracking)`,
  }])
);

// Semantic colors mapped into Tailwind utilities.
const colorTokens = [
  "background",
  "foreground",
  "card",
  "card-foreground",
  "popover",
  "popover-foreground",
  "accent",
  "accent-foreground",
  "primary",
  "primary-foreground",
  "primary-hover",
  "secondary",
  "secondary-foreground",
  "muted",
  "muted-foreground",
  "border",
  "input",
  "ring",
  "destructive",
  "destructive-foreground",
  "warning",
  "warning-foreground",
  "info",
  "info-foreground",
  "success",
  "success-foreground",
  "overlay",
];

export const colors = Object.fromEntries(
  colorTokens.map((name) => [
    name,
    `hsl(var(--${name}))`,
  ])
);

// These names describe roles within a category, independently of brand colors.
export const colorRoles = {
  surface: ["primary", "secondary", "tertiary", "raised", "inverse"],
  text: ["primary", "secondary", "muted", "inverse", "action"],
  border: ["primary", "secondary", "inverse", "action"],
};

export const theme = {
  fontFamily: {
    sans: ["var(--font-sans)"],
    heading: ["var(--font-heading)"],
  },
  fontSize: {
    xs: ["var(--font-size-xs)", { lineHeight: "var(--line-height)" }],
    sm: ["var(--font-size-sm)", { lineHeight: "var(--line-height)" }],
    base: ["var(--font-size-md)", { lineHeight: "var(--line-height)" }],
    lg: ["var(--font-size-lg)", { lineHeight: "var(--line-height)" }],
  },
  fontWeight: {
    medium: "var(--font-weight-medium)",
    semibold: "var(--font-weight-bold)",
  },
  borderRadius: {
    sm: "var(--radius-sm)",
    md: "var(--radius)",
    lg: "var(--radius-lg)",
    xl: "var(--radius-lg)",
    full: "var(--radius-full)",
  },
  extend: {
    zIndex: {
      overlay: "var(--z-overlay)",
      popover: "var(--z-popover)",
      toast: "var(--z-toast)",
    },
    borderWidth: { DEFAULT: "var(--border-width)" },
    ringWidth: { 1: "var(--focus-width)", 2: "var(--focus-width)" },
    ringOffsetWidth: { 2: "var(--focus-offset)" },
    boxShadow: {
      DEFAULT: "var(--shadow)",
      sm: "var(--shadow-sm)",
      md: "var(--shadow)",
      lg: "var(--shadow-dialog)",
    },
    opacity: { disabled: "var(--disabled-opacity)" },
    transitionDuration: { DEFAULT: "var(--duration)" },
  },
};
