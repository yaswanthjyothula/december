# Kaizen Design System — Component Specifications

All interactive components build on **React Aria** for WCAG 2.1 AA accessibility and use Kaizen design tokens.

---

## Actions & Navigation

### Button
- **Base:** `rounded.md` (`7px`), `cursor: pointer`, `padding: 12px 24px`, transition `150ms ease-in-out`.
- **Variants:**
  - `primary`: bg `primary` (`#844587`), text `text-inverse`, no border. Limit one per section. Hover `primary-hover` (`#5f3361`), active `primary-active` (`#4a234d`), disabled bg `gray-300`.
  - `secondary`: bg `surface-primary`, text `text-primary`, border `2px solid border-default`. Hover border/text `primary`, active bg `purple-100`, disabled text `gray-400` / border `gray-300`.
  - `tertiary`: transparent bg, text `text-primary`, no border.
- **Sizes:** `small` (`8px 16px`, `button-secondary`), `medium` (`12px 24px`, `button-secondary`), `large` (`16px 32px`, `button-primary`).
- **Focus:** `:focus-visible` -> `outline: 2px solid border-focus; outline-offset: 2px`.
- **Props:** `variant`, `size`, `isDisabled`, `fullWidth`, `icon`, `iconPosition` (`"start" | "end"`), `hasHiddenLabel`, `onPress`.

### Link & LinkButton & ButtonGroup
- **Link:** `typography.body`, `color: primary`, underlined, visited `purple-600`, props `href`, `target`.
- **LinkButton:** Identical visual appearance to `Button`, rendered as `<a>` with `href`, `target`, `download`.
- **ButtonGroup:** `display: flex`, `gap: 12px`, `align-items: center`, `orientation` (`"horizontal" | "vertical"`).

### Tabs (`Tabs`, `TabList`, `Tab`)
- **TabList:** `display: flex`, `gap: 4px`, `border-bottom: 1px solid border-default`.
- **Tab:** `padding: 12px 16px`, `button-secondary`, `border-bottom: 2px solid transparent`. Selected -> `color: primary`, `border-bottom-color: primary`. Disabled -> `gray-400`.
- **Props:** `selectedKey`, `onSelectionChange`, `id`, `isDisabled`.

### Pagination
- **Buttons:** `40x40px`, `rounded.md`, `gap: 8px`. Active `isCurrent` -> bg `primary`, text `text-inverse`.
- **Props:** `currentPage`, `totalPages`, `onPageChange`, `pageSize`, `siblingCount`.

---

## Layout, Containers & Data Display

### Container & Content & TitleBlock
- **Container:** `narrow` (`640px`), `default` (`1024px`), `wide` (`1280px`), `full` (`100%`); padding `24px` mobile, `32px` tablet+.
- **Content:** `tag` (`"main" | "article" | "section" | "div"`), `padding: 24px`. Use `tag="main"` for primary page content.
- **TitleBlock:** `padding: 24px 0`, `border-bottom: 1px solid border-default`. Props: `title`, `breadcrumb`, `avatar`, `primaryAction`, `secondaryAction`, `overflowActions`, `navigationTabs`.

### Card, Tile & Well
- **Card / Tile:** `rounded.md`, `border: 2px solid border-default`, bg `surface-primary`, `padding: 24px`. Variants: `default`, `elevated` (shadow level 1, no border), `outlined` (transparent bg). Clickable hover -> `gray-400`; selected -> `primary`. Padding options: `none` (`0`), `compact` (`16`), `default` (`24`), `large` (`32`).
- **Well:** `rounded.md`, `border: 2px solid border-default`, bg `surface-secondary`, `padding: 24px`. Variants: `default`, `outlined`, `filled`. Props: `noMargin`, `isLoading`, `borderStyle` (`"solid" | "dashed" | "borderless"`).

### Table (`Table`, `TableHeader`, `TableRow`, `TableRowCell`)
- **Container:** `rounded.md`, `border: 2px solid border-default`, bg `surface-primary`; row bottom border `1px solid border-default`.
- **Header:** bg `surface-secondary`, `typography.label`, `padding: 12px 16px`.
- **Variants:** `default` (`16px` row padding, `body`), `compact` (`8px`, `body-small`), `data` (`16px`, `body`, right-aligned numbers).
- **Row states:** hover `surface-secondary`; selected `purple-100`.
- **Props:** `variant`, `reversed`, `isSelected`, `isDisabled`, `onRowClick`, `sortable`, `sortDirection`, `onSort`, `align`.

### Divider, Collapsible, Filter & Workflow
- **Divider:** `1px` line in `border-default`, margin `24px` (`orientation: "horizontal" | "vertical"`, `spacing: "none" | "small" | "medium" | "large"`).
- **Collapsible:** `rounded.md`, `height` transition `200ms`. Props: `title`, `isOpen`, `onToggle`.
- **Filter:** `rounded.md`, `2px solid border-default`, `padding: 16px`. Props: `filters`, `activeFilters`, `onFilterChange`.
- **Workflow:** `gap: 16px`; `32x32px` circular step indicators; `2px` connector (`min-width: 40px`). Statuses: `incomplete` (outlined), `current` (`primary`), `complete` (`success`), `error` (`danger`).

---

## Forms & Inputs

All field controls share `rounded.md` (`7px`), `2px solid border-default`, `typography.body`, `padding: 12px 16px`, `:focus-within` -> `border-focus`, `isInvalid` -> `danger`, `isDisabled` -> `surface-tertiary` + `gray-400`.

- **TextField:** Single-line input (`text`, `email`, `password`, `number`, `tel`, `url`), `label` (required), `description`, `validationMessage`, `reversed`, `startIcon`, `endIcon`.
- **TextAreaField:** Multi-line input (`min-height: 96px`, `resize: vertical`, `rows` default `4`).
- **SearchField:** Input with left search icon (`12px` offset) and `ClearButton` (`24x24px`, `rounded.full`). Variants: `primary`, `secondary`.
- **Select / SingleSelect / MultiSelect:** `min-height: 44px`. `Select` supports `default` and `searchable`; `SingleSelect` wraps React Aria `Select` with `MenuItem` children; `MultiSelect` accepts `Set<string>` `selectedKeys`.
- **Checkbox:** `20x20px`, `rounded.sm` (`4px`), `2px solid border-default`. Supports `isSelected`, `isIndeterminate`, `isDisabled`.
- **Radio & RadioGroup:** `20x20px`, `rounded.full`, selected `8px` inner dot in `primary`. `RadioGroup` requires `label` and supports `orientation` (`"horizontal" | "vertical"`).
- **ToggleSwitch:** `44x24px` track (`rounded.full`), `18x18px` thumb (`2px` off -> `22px` on), transition `200ms`.
- **Slider:** `4px` track (`gray-300`), `20x20px` thumb (`primary`). Props: `minValue`, `maxValue`, `step`, `showMinMaxLabels`, `labelPosition`.
- **DatePicker / DateRangePicker / DateInput / TimeField / Calendar:** React Aria date/time pickers (`Calendar` uses `40x40px` cells with `today` `2px solid primary` border).
- **RichTextEditor:** `min-height: 200px`, toolbar in `surface-secondary` (`8px` padding).
- **LikertScale:** `40x40px` scale items (`3 | 5 | 7 | 10`), `minLabel`, `maxLabel`.
- **Primitives:** `Label`, `FieldGroup`, `FieldMessage` (`description` | `validation`), `Input`, `TextArea`, `ClearButton`.

---

## Feedback, Overlays, Typography & Media

- **Notification:** `rounded.md`, `2px` border, `padding: 16px`, `min-height: 48px`. Variants: `success`, `error`, `warning`, `info`. Auto-dismisses `success`/`info` by default (`5000ms`), manual dismiss for `error`/`warning`.
- **Badge:** `rounded.full`, `padding: 2px 8px`, `min-width: 20px`, `body-small`. Variants: `primary`, `success`, `warning`, `danger`, `neutral`. (`Tag` is deprecated in favor of `Badge`.)
- **ProgressBar & Loading:** `ProgressBar` (`8px` height, `rounded.full`, `default | success | warning | danger`); `Loading` spinner (`small: 24px`, `medium: 40px`, `large: 64px`).
- **EmptyState, GuidanceBlock, ErrorPage, LabelledMessage:** Empty/guidance/error patterns with `heading`, `description`, `illustration`, `action`/`actions`. `GuidanceBlock` supports `default` and `prominent` (`purple-100` bg, `primary` border).
- **Modal:** Overlay `rgba(0,0,0,0.5)` + `blur(2px)`, `z-index: 1000`. Container `surface-primary`, `rounded.lg`, shadow level 3. Variants: `generic` (`600px`, `32px`), `confirmation` (`480px`, `24px`), `input` (`720px`, `32px`). Traps focus and closes on `Escape`.
- **Menu & Popover & Tooltip:**
  - `Menu`: `MenuPopover` (`rounded.md`, `8px` padding, shadow level 2), `MenuItem` (`12px 16px`, `min-height: 40px`), `MenuSection`.
  - `Popover`: `rounded.md`, `16px` padding, `max-width: 400px`, shadow level 2.
  - `Tooltip`: `rounded.sm`, `gray-600` bg, `text-inverse`, `padding: 8px 12px`, `max-width: 250px`, `z-index: 10000`. Never hide critical information in tooltips.
- **Typography & Media:** `Heading` (`display-0` and `heading-1..6`, use `tag` prop when visual/semantic levels differ), `Text` (`large | body | small | extra-small`), `Icon` (`Material Symbols Outlined`, `24x24px`, `isMeaningful` + `aria-label`), `Avatar` (`small: 24px`, `medium: 40px`, `large: 64px`), `AvatarGroup` (`-8px` overlap, `maxVisible: 3`), `Illustration`, `Brand`, `BrandMoment`.
- **Root & A11y Utilities:** `KaizenProvider` (`reversed`, `router`, `locale`), `VisuallyHidden`, `Focusable`.
