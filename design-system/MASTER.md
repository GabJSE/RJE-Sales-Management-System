# RJE SHOP SYSTEM design system

The design supports an operational commerce dashboard. Use the mint palette, soft surfaces and visual hierarchy inspired by the supplied dashboard reference. RJE retains its own logo, workflows, data, terminology and Inter Variable typography. All future frontend work must follow this system and use the UI/UX Pro Max skill defined in `AGENTS.md`.

## Source of truth

- `sales-system/frontend/src/theme.css` defines semantic color, elevation and focus tokens.
- `sales-system/frontend/src/design-system.css` defines shared spacing, dimensions, typography, component styles and responsive behavior.
- Use semantic variables in page CSS. Update the central tokens when the entire system needs a design change. Update the initial theme bootstrapping in `index.html` and `src/utils/theme.js` when the canvas changes.

## Color roles

| Token suffix (`--rje-`) | Light | Dark |
| --- | --- | --- |
| canvas | #E7F3F1 | #0C201F |
| sidebar | #F3FAF8 | #112927 |
| surface | #FFFFFF | #162D2B |
| surface-soft | #F2F8F6 | #1C3734 |
| surface-elevated | #E4F0ED | #25433F |
| input | #F5FAF8 | #1C3734 |
| ink | #142C30 | #EFFAF6 |
| muted | #4C6668 | #AEC8C3 |
| line | #D4E5E1 | #30504B |
| line-strong | #A8C6C0 | #52736C |
| accent | #086B60 | #08766A |
| accent-hover | #07564E | #09685E |
| accent-text | #086B60 | #8DE3D0 |
| on-accent | #FFFFFF | #FFFFFF |
| selected | #CBEDE4 | #284C44 |
| hover | #E4F5EF | #203F39 |
| success / success-bg | #166534 / #EAF7EF | #86EFAC / #12372C |
| warning / warning-bg | #854D0E / #FEF3C7 | #FDE68A / #40321C |
| danger / danger-bg | #B42334 / #FFF0F1 | #FDA4AF / #422333 |
| info / info-bg | #155E75 / #ECFEFF | #67E8F9 / #163747 |
| chart-revenue | #087F73 | #5CD5BC |
| chart-profit | #B45309 | #FBBF24 |

The accent action uses white text in both modes. Accent text is independently tuned for links and selected surfaces. Status colors always accompany meaningful text.

## Foundations

| Property | Standard |
| --- | --- |
| Typography | Inter Variable, 14px body, 13px table/secondary, 16–20px headings, 26–30px page titles, 28–32px KPI values |
| Weights | 400 body, 500 labels, 600 controls and card headings, 650–750 titles and metrics |
| Spacing | 4, 8, 12, 16, 20, 24, 32px |
| Radius | 8px small, 12px medium, 18px panel, 999px status pill |
| Controls | Prefer 44px hit area, 18px Lucide icons and 8px action gaps |
| Shadow | `--rje-shadow-sm` for panels, `--rje-shadow-md` for popovers/dialogs, `--rje-shadow-inset` for selected controls |
| Surface | Solid semantic panels and restrained tinted KPI surfaces, translucent workspace controls |
| Motion | 120–180ms feedback, honor reduced motion |
| Focus | Visible 2px accent-text outline with offset, focus restored after dismissal |

## Component standards

- **Shell** — inset collapsible desktop sidebar, active page highlight, searchable page navigation, account settings and theme controls. At 700px and below use a dismissible navigation drawer with keyboard focus containment.
- **Page header** — one page heading, useful description, primary action and date filters in stable positions. Use the shared date-range component where applicable.
- **Cards** — semantic bordered surface, consistent padding, optional section heading. Metric cards use tabular numerals and restrained teal icon backgrounds. Avoid nested raised surfaces.
- **Buttons and inputs** — use semantic primary/secondary/destructive styles, visible labels, accessible icon names, clear disabled/loading states and field-level validation. Use 16px mobile inputs.
- **Tables** — retain sortable/searchable data, consistent headers, local horizontal scrolling with a focusable labeled region, wrapping long identifiers and mobile labeled cards where supported. Pagination controls remain usable at narrow widths.
- **Charts** — display actual units and labeled series, distinguish values by color and text, show accessible chart values and resize within the parent. Profit uses only reconciled source data.
- **Badges** — semantic success, warning, error, info, and neutral labels. Use readable text and wrap long labels.
- **Dialogs and menus** — use solid elevated surfaces, visible dismissal controls, Escape and focus restoration. Keep content within the viewport.
- **Async states** — skeleton/loading status, actionable empty states, error feedback with retry, and announced success. Preserve valid saved data and inputs during failure.

## Responsive rules

Use minmax(0,1fr), wrapping flex layouts and fluid widths, with desktop grids reduced at 1100px and content padding reduced at 850px. At 700px and below switch to mobile navigation, reflow search and controls, keep charts within cards and contain table scroll locally. Test 375, 650, 768, 1024 and 1440px in both themes and short viewport heights. Maintain 4.5:1 normal text contrast.
