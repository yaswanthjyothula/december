# Kaizen Design System — Tokens Reference

## Colors

### Full Palette

```yaml
colors:
  # Purple
  purple-100: '#f4edf8'
  purple-200: '#dfc9ea'
  purple-300: '#c9a5dd'
  purple-400: '#ae67b1'
  purple-500: '#844587'
  purple-600: '#5f3361'
  purple-700: '#4a234d'
  purple-800: '#2f2438'

  # Blue
  blue-100: '#e6f6ff'
  blue-200: '#bde2f5'
  blue-300: '#73c0e8'
  blue-400: '#008bd6'
  blue-500: '#0168b3'
  blue-600: '#004970'
  blue-700: '#003157'

  # Green
  green-100: '#e8f8f4'
  green-200: '#c4ede2'
  green-300: '#8fdbc7'
  green-400: '#5dcaad'
  green-500: '#3f9a86'
  green-600: '#2c7d67'
  green-700: '#22594a'

  # Yellow
  yellow-100: '#fff9e4'
  yellow-200: '#ffeeb3'
  yellow-300: '#ffe36e'
  yellow-400: '#ffca4d'
  yellow-500: '#ffb600'
  yellow-600: '#c68600'
  yellow-700: '#876400'

  # Red
  red-100: '#fdeaee'
  red-200: '#f9c2cb'
  red-300: '#f597a8'
  red-400: '#e0707d'
  red-500: '#c93b55'
  red-600: '#a82433'
  red-700: '#6c1e20'

  # Orange
  orange-100: '#fff0e8'
  orange-200: '#ffd1b9'
  orange-300: '#ffb08a'
  orange-400: '#ff9461'
  orange-500: '#e96c2f'
  orange-600: '#b74302'
  orange-700: '#903c00'

  # Neutral Grays
  gray-100: '#f9f9f9'
  gray-200: '#f4f4f5'
  gray-300: '#eaeaec'
  gray-400: '#cdcdd0'
  gray-500: '#878792'
  gray-600: '#524e56'

  # Base
  white: '#ffffff'
  black: '#000000'

  # Data Visualization (colorblind-safe)
  data-viz-favorable: '#7dd5bd'
  data-viz-unfavorable: '#e68d97'
```

### Semantic Color Mapping

| Token | Reference | Resolved Hex | Usage |
| :--- | :--- | :--- | :--- |
| `primary` | `colors.purple-500` | `#844587` | Primary actions, brand moments |
| `primary-hover` | `colors.purple-600` | `#5f3361` | Primary hover state |
| `primary-active` | `colors.purple-700` | `#4a234d` | Primary active/pressed state |
| `success` | `colors.green-500` | `#3f9a86` | Success states, positive feedback |
| `success-light` | `colors.green-100` | `#e8f8f4` | Success notification/tag background |
| `warning` | `colors.yellow-500` | `#ffb600` | Warning states, cautionary UI |
| `warning-light` | `colors.yellow-100` | `#fff9e4` | Warning notification background |
| `danger` | `colors.red-500` | `#c93b55` | Error states, destructive actions |
| `danger-light` | `colors.red-100` | `#fdeaee` | Error notification/tag background |
| `info` | `colors.blue-500` | `#0168b3` | Informational states |
| `info-light` | `colors.blue-100` | `#e6f6ff` | Info notification/status background |
| `neutral` | `colors.gray-500` | `#878792` | Neutral indicators |
| `surface-primary` | `colors.white` | `#ffffff` | Primary surface background |
| `surface-secondary` | `colors.gray-100` | `#f9f9f9` | Secondary surface / well / table header |
| `surface-tertiary` | `colors.gray-200` | `#f4f4f5` | Disabled input background |
| `text-primary` | `colors.gray-600` | `#524e56` | Primary text content |
| `text-secondary` | `colors.gray-500` | `#878792` | Secondary text content |
| `text-inverse` | `colors.white` | `#ffffff` | Text on dark backgrounds |
| `border-default` | `#e1e2ea` | `#e1e2ea` | Default border color |
| `border-focus` | `colors.blue-500` | `#0168b3` | Focus ring color |

### Contrast Requirements (WCAG AA)
- Normal text (`< 18px`): `4.5:1` minimum
- Large text (`>= 18px`): `3:1` minimum
- UI components: `3:1` minimum

---

## Typography

Dual-typeface modular scale (1.25 ratio):
- **Tiempos Headline** (`"Tiempos Headline", Georgia, serif`): Display typography and brand moments
- **Inter** (`"Inter", "Noto Sans", Helvetica, Arial, sans-serif`): UI components, headings, and body text

| Token | Font Family | Size | Line Height | Weight | Usage |
| :--- | :--- | :--- | :--- | :--- | :--- |
| `display-0` | Tiempos Headline | `72px` | `84px` | `800` | Hero sections, large displays (`letterSpacing: 0em`) |
| `heading-1` | Inter | `34px` | `42px` | `500` | Page titles (`h1`) |
| `heading-2` | Inter | `28px` | `36px` | `600` | Major sections (`h2`) |
| `heading-3` | Inter | `22px` | `30px` | `600` | Subsections (`h3`) |
| `heading-4` | Inter | `18px` | `24px` | `600` | Minor headings (`h4`) |
| `heading-5` | Inter | `16px` | `24px` | `600` | Small headings (`h5`) |
| `heading-6` | Inter | `14px` | `24px` | `600` | Micro headings (`h6`) |
| `body-large` | Inter | `20px` | `30px` | `400` | Lead paragraphs |
| `body` | Inter | `16px` | `24px` | `400` | Body text (default) |
| `body-small` | Inter | `14px` | `18px` | `400` | Supporting text |
| `body-extra-small` | Inter | `12px` | `18px` | `400` | Captions, fine print |
| `body-bold` | Inter | `16px` | `24px` | `600` | Bold body text |
| `button-primary` | Inter | `18px` | `24px` | `500` | Primary button labels |
| `button-secondary` | Inter | `16px` | `24px` | `500` | Secondary button labels, tabs |
| `label` | Inter | `14px` | `24px` | `600` | Form labels, table headers |

---

## Layout, Spacing, Shapes & Elevation

### Spacing Scale (Base-8)
- **Numeric scale (px):** `0, 1, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 56, 64, 72, 80, 96, 112, 128, 160, 200, 240, 280, 320`
- **Semantic tokens:** `xs: 6px`, `sm: 12px`, `md: 24px`, `lg: 36px`, `xl: 48px`, `xxl: 60px`, `xxxl: 72px`, `xxxxl: 84px`, `xxxxxl: 96px`

### Responsive Breakpoints & Grid
- **Mobile:** `< 48em` (`< 768px`)
- **Tablet:** `48em - 64em` (`768px - 1024px`)
- **Desktop:** `> 64em` (`1024px+`)
- **Grid:** 12-column grid with `{spacing}` gutters, mobile-first.

### Border Radius (`rounded`)
| Token | Value | Usage |
| :--- | :--- | :--- |
| `none` | `0px` | Sharp corners, data tables |
| `sm` | `4px` | Small elements, tooltips, checkboxes, menu items |
| `md` | `7px` | Default (buttons, inputs, cards, wells, notifications) |
| `lg` | `10px` | Focus rings, modals |
| `xl` | `16px` | Large containers |
| `full` | `9999px` | Pills, badges, avatars, radios, switches, sliders |

### Z-Index & Shadows
- **Z-Index:** Base (`0`), Elevated/Sticky (`1`), Dropdown/Popover (`10`), Navigation/Fixed Header (`100`), Modal/Overlay (`1000`), Tooltip/Critical (`10000`).
- **Shadows:** Level 0 (none, default), Level 1 (subtle, elevated cards), Level 2 (medium, dropdowns/popovers/tooltips), Level 3 (strong, modals/dialogs).
