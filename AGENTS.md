# RJE SHOP SYSTEM development guidelines

## Frontend design and UX

Apply `.agents/skills/ui-ux-pro-max/SKILL.md` to every future frontend task, including new screens, component changes, styling, accessibility reviews and responsive bug fixes. Read its applicable guidance and run focused design-system, domain or stack searches before making substantial UI decisions.

### Design direction

RJE is an operational commerce dashboard for shop owners and staff. The UI/UX Pro Max recommendation for business intelligence and analytics is a data-dense dashboard with a clear grid, KPI cards, searchable tables, restrained surfaces and predictable interactions. Adapt this to the existing RJE brand and workflows with soft mint canvas, teal accents, subtly elevated surfaces, and restrained translucent workspace controls. Follow [design-system/MASTER.md](design-system/MASTER.md) and [docs/UI-UX-GUIDELINES.md](docs/UI-UX-GUIDELINES.md) for all frontend work. Use the existing packaged Inter Variable font and Lucide React outline icons throughout. Preserve the real RJE logo.

### Design tokens

The color source of truth is `sales-system/frontend/src/theme.css`. Shared size, spacing and layout tokens and component contracts live in `sales-system/frontend/src/design-system.css`. Use their semantic CSS variables in page-specific CSS. Preserve both light and dark themes.

| Role | Light | Dark |
| --- | --- | --- |
| Canvas | `#E7F3F1` | `#0C201F` |
| Surface | `#FFFFFF` | `#162D2B` |
| Primary text | `#142C30` | `#EFFAF6` |
| Secondary text | `#4C6668` | `#AEC8C3` |
| Primary action | `#086B60` | `#08766A` |
| Accent text | `#086B60` | `#8DE3D0` |
| Success text | `#166534` | `#86EFAC` |
| Warning text | `#854D0E` | `#FDE68A` |
| Error text | `#B42334` | `#FDA4AF` |

- Use Inter Variable, 14px/1.5 for the desktop dashboard body, 13px for secondary and table text, 16–20px for section headings, 26–30px for page titles, and 28–32px for KPIs. Use tabular numerals for money and quantities. Mobile form inputs use 16px.
- Use the 4px spacing scale (4, 8, 12, 16, 20, 24, 32px), 8px small, 12px medium and 18px large corner radii. Use subtle borders and the shared elevation tokens. Prefer 44px interactive controls and 8px gaps for touch actions.
- Use 18px outline icons for standard navigation and controls. Icon-only actions require accessible names. Decorative icons use `aria-hidden`.
- Use a visible focus ring, semantic hover/selected/disabled states, and restrained 120–180ms feedback. Honor `prefers-reduced-motion`.

### Application patterns

- Maintain the inset, collapsible desktop sidebar and workspace page search and mobile navigation drawer at 700px and below. Keep navigation labels, active location, keyboard access, Escape dismissal and focus restoration. Keep page titles, primary actions and filters in predictable positions.
- Use a single page heading and clear section hierarchy. Dashboards prioritize actionable KPIs and actual source data. Give charts readable labels, units, accessible summaries and empty/error states.
- Use bordered, consistent panels for product inventory, cards, forms, reports and data management. Keep numerical columns legible, product images proportionate, and long IDs/text wrap or disclose their full value. Keep table scrolling local and keyboard accessible. Use labeled mobile rows for dense tables where appropriate.
- Use visible labels, native input semantics, field-level help and validation. Keep primary actions distinct from secondary and destructive actions. Prevent duplicate asynchronous submissions, preserve input on failure and provide feedback.
- Use skeletons or a labeled loading indicator for asynchronous reads, meaningful empty messages with a next action, actionable error messages with retry where applicable, and explicit success confirmation. Announce changes through `role="status"` or `role="alert"` as appropriate. Preserve focus on dialogs and return it to the initiating control on dismissal.
- Keep checkout or transaction interfaces aligned with these patterns if introduced. Preserve prices, calculation rules, inventory updates, permissions, API contracts and database behavior during UI work.

### Verification before delivery

- Review mobile, tablet and desktop at 375, 650, 768, 1024 and 1440px in both themes. Include short heights, long data, tables, drawers, forms and empty/error/loading states. Check for document overflow, cut-off controls, overlapping content and misaligned grids.
- Verify keyboard navigation and focus, accessible control names, labels, minimum 4.5:1 normal text contrast and reduced-motion behavior. Use accessible role/label queries in browser tests.
- Run `npm run test`, `npm run build` and `npm run test:ui` from `sales-system/frontend` after relevant changes. Use existing mocked API fixtures for UI verification. Report any failures or unverified states.
