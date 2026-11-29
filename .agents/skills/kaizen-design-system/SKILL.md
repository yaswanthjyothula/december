---
name: kaizen-design-system
description: >-
  Kaizen Design System specification and component map for building consistent,
  WCAG 2.1 AA accessible React interfaces. Use this skill whenever creating,
  styling, reviewing, or refactoring frontend UI components, tokens, forms,
  tables, modals, or layouts in this repository.
metadata:
  version: alpha
  source: Culture Amp Kaizen Design System
---

# Kaizen Design System

Use this skill as the design token, component, and accessibility map for all frontend work in this repository so every contributor builds consistent, accessible interfaces.

## Core Principles

1. **Token-driven styling:** Never hardcode hex values, arbitrary pixel spacing, or ad-hoc font sizes. Map styling to Kaizen color, typography, spacing, radius, and elevation tokens.
2. **WCAG 2.1 AA compliance by default:** Maintain `4.5:1` contrast for normal text (`< 18px`), `3:1` for large text (`>= 18px`) and UI controls, visible `:focus-visible` outlines (`2px solid #0168b3`, `2px` offset), keyboard navigation, and accessible labels.
3. **Single heading hierarchy:** One `<h1>` per page, never skip heading levels (`h1 -> h2 -> h3`), and keep body line lengths within 50–75 characters.
4. **Accessible form and action semantics:** Pair every input with a visible label (never placeholder-only), show `validationMessage` when `isInvalid`, use `isDisabled` rather than CSS-only disabled styles, and provide `aria-label` when `hasHiddenLabel` is true.

## Quick Token Map

| Category | Key Tokens | Values |
| :--- | :--- | :--- |
| **Brand & Primary** | `primary`, `primary-hover`, `primary-active` | `#844587`, `#5f3361`, `#4a234d` |
| **Semantic Status** | `success`, `warning`, `danger`, `info` | `#3f9a86`, `#ffb600`, `#c93b55`, `#0168b3` |
| **Semantic Light Surfaces** | `success-light`, `warning-light`, `danger-light`, `info-light` | `#e8f8f4`, `#fff9e4`, `#fdeaee`, `#e6f6ff` |
| **Surfaces & Borders** | `surface-primary`, `surface-secondary`, `surface-tertiary`, `border-default`, `border-focus` | `#ffffff`, `#f9f9f9`, `#f4f4f5`, `#e1e2ea`, `#0168b3` |
| **Text** | `text-primary`, `text-secondary`, `text-inverse` | `#524e56`, `#878792`, `#ffffff` |
| **Data Viz (Colorblind-Safe)** | `data-viz-favorable`, `data-viz-unfavorable` | `#7dd5bd`, `#e68d97` |
| **Typography** | `display-0` (`Tiempos Headline`), `heading-1..6`, `body`, `label` (`Inter`) | `72px` display; `34px -> 14px` headings; `16px` body |
| **Radius** | `rounded.none`, `sm`, `md`, `lg`, `xl`, `full` | `0px`, `4px`, `7px`, `10px`, `16px`, `9999px` (`7px` default) |
| **Spacing (Base-8)** | `xs` (`6px`), `sm` (`12px`), `md` (`24px`), `lg` (`36px`), `xl` (`48px`) | Numeric scale `0..320px`; prefer `8, 16, 24, 32` |

## Component Map

Use this index to pick the right Kaizen component pattern before building custom markup:

| Need | Component | Key Variants / Notes |
| :--- | :--- | :--- |
| **Actions** | `Button`, `LinkButton`, `ButtonGroup`, `ClearButton` | `primary` (one CTA per section), `secondary` (`2px` border), `tertiary` |
| **Navigation & Links** | `Tabs` (`TabList`, `Tab`), `Link`, `Pagination`, `TitleBlock` | `2px` bottom border indicator; `40x40px` pagination buttons |
| **Layout & Grouping** | `Container`, `Card`, `Tile`, `Well`, `Content`, `Divider`, `Collapsible` | `Container` sizes: `narrow` (640), `default` (1024), `wide` (1280), `full` |
| **Tables & Data** | `Table` (`TableHeader`, `TableRow`, `TableRowCell`), `Filter`, `Workflow` | `default`, `compact`, `data` (right-aligned numbers); `0px` cell corners |
| **Forms & Inputs** | `TextField`, `TextAreaField`, `SearchField`, `Select`, `SingleSelect`, `MultiSelect`, `Checkbox`, `Radio`, `ToggleSwitch`, `Slider`, `DatePicker`, `DateRangePicker`, `TimeField`, `DateInput`, `RichTextEditor`, `LikertScale` | Built on React Aria; visible `Label`, `FieldGroup`, `FieldMessage` required; `44px` min control height |
| **Feedback & Status** | `Notification`, `Badge`, `ProgressBar`, `Loading`, `EmptyState`, `ErrorPage`, `GuidanceBlock`, `LabelledMessage` | Use `Badge` instead of deprecated `Tag` for new UI |
| **Overlays & Menus** | `Modal`, `Popover`, `Menu` (`MenuTrigger`, `MenuItem`), `Tooltip` | `Modal` traps focus & closes on `Escape`; never put critical info in `Tooltip` |
| **Typography & Media** | `Heading`, `Text`, `Label`, `Icon`, `Avatar`, `AvatarGroup`, `Illustration`, `Brand`, `BrandMoment` | `Material Symbols Outlined` via CDN for `Icon`; `isMeaningful` + `aria-label` when non-decorative |
| **Utilities & Root** | `KaizenProvider`, `VisuallyHidden`, `Focusable` | Wrap root with `KaizenProvider` when using Kaizen React Aria primitives |

## Reference Specifications (Load on Demand)

- **Tokens (Colors, Typography, Layout, Elevation, Shapes):** [references/tokens.md](./references/tokens.md)
- **Component Catalog (Styles, Variants, States, Props):** [references/components.md](./references/components.md)
- **Do's, Don'ts & Verification Checklist:** [references/guidelines.md](./references/guidelines.md)

## Workflow When Applying This Skill

1. **Check tokens first:** Read [references/tokens.md](./references/tokens.md) and map any Tailwind classes or CSS variables in [frontend/tailwind.config.js](../../../frontend/tailwind.config.js) and [frontend/src/index.css](../../../frontend/src/index.css) to Kaizen semantic tokens.
2. **Match component specs:** Read [references/components.md](./references/components.md) for exact padding, border widths (`2px` interactive controls), radii (`7px` default), states (`hover`, `active`, `focus-visible`, `disabled`, `invalid`), and props.
3. **Audit before finishing:** Review [references/guidelines.md](./references/guidelines.md) to verify WCAG AA contrast, heading hierarchy, form labels, and touch targets (`>= 44x44px`), then run `npm run build --prefix frontend`.
