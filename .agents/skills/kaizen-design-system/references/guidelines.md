# Kaizen Design System — Do's, Don'ts & Review Checklist

## Colors
- **Do:** Use semantic color tokens (`primary`, `success`, `warning`, `danger`, `info`, `surface-*`, `text-*`, `border-*`).
- **Do:** Verify WCAG AA contrast (`4.5:1` normal text, `3:1` large text `>= 18px` and UI controls).
- **Do:** Pair color with non-color cues (icons, text labels, patterns).
- **Do:** Use `data-viz-favorable` (`#7dd5bd`) and `data-viz-unfavorable` (`#e68d97`) for charts.
- **Don't:** Hardcode raw hex values when a token exists, rely on color alone, use `danger` for non-critical UI, or mix semantic and numeric scale naming inconsistently.

## Typography
- **Do:** Use typography tokens (`heading-1..6`, `body`, `label`), keep one `<h1>` per page, maintain sequential heading hierarchy (`h1 -> h2 -> h3`), and use `<strong>` for emphasis.
- **Do:** Maintain 50–75 character line lengths for body prose.
- **Don't:** Skip heading levels (use the `tag` prop if visual hierarchy differs), drop below `12px` (`body-extra-small`), clip descenders with tight line-heights, or set all-caps on strings longer than 3 words.

## Spacing & Layout
- **Do:** Follow the base-8 grid (`8, 16, 24, 32`) via spacing tokens, design mobile-first (`< 48em` / `768px`), keep touch targets `>= 44x44px`, and test at `320px`, `768px`, `1024px`, and `1440px`.
- **Don't:** Use arbitrary spacing values, tighten spacing below `4px`, hardcode fixed pixel widths, allow horizontal scroll on mobile, or overlap interactive elements.

## Components & Forms
- **Do:** Use component `variant` props, `isDisabled`, `onPress` (for touch + keyboard parity), `isInvalid` + `validationMessage`, visible `label` props, `isRequired`, `description` helper text, `FieldGroup`, and `hasHiddenLabel` + `aria-label` for icon-only buttons.
- **Don't:** Override base styles when a variant exists, remove `:focus-visible` outlines, use `placeholder` as a label, hide validation errors, reset forms on validation failure, or mix inconsistent button/card variants in one context.

## Accessibility
- **Do:** Test keyboard navigation (`Tab`, `Enter`, `Escape`, `Arrow` keys) and screen readers (VoiceOver, NVDA, JAWS), trap focus inside modals, and dismiss overlays with `Escape`.
- **Don't:** Use `tabindex > 0`, use `aria-label` when visible text already exists, auto-play media without controls, use images of text, or put critical information in `Tooltip`.

## Performance
- **Do:** Use CSS variables for theming, keep `Inter` with system font fallbacks, lazy-load `Tiempos Headline`, tree-shake imports, and memoize hot re-rendering rows (`React.memo`).
- **Don't:** Import entire token/icon bundles, load unused font weights, inline large SVGs instead of `Icon`, or re-render entire forms on single-field input.
