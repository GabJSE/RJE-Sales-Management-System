# RJE UI/UX guidelines

Follow `../design-system/MASTER.md` and `../AGENTS.md` on every frontend task. Use the actual RJE logo, Inter Variable, Lucide icons, semantic theme tokens and shared component styling. The design is an original commerce workspace with a mint and teal palette, subtle elevation and a functional dashboard grid.

## Current page inventory

| Route | Existing function |
| --- | --- |
| `/`, `/dashboard` | Authentication gate and TikTok overview |
| `/products`, `/tiktok/products` | Product inventory, variants, capital cost and pricing |
| `/tiktok/orders` | Orders, fulfillment status and historical capital |
| `/tiktok/customer-service` | Conversations, manual messaging and automation settings |
| `/tiktok/reviews` | Product reviews |
| `/tiktok/settlements` | Earnings, withdrawals, statements, transaction details and profit |
| `/reports` | Daily settlement and profit reports, export |
| `/settings`, `/settings/tiktok` | Business, appearance, security and TikTok integration |
| `/users` | Administrator user management |
| `/backup` | Administrator backup information and data management |

Inventory and sales analytics are represented by current TikTok catalog/orders and dashboard routes. Withdrawals, transactions and profit are existing finance views. Preserve these capabilities and original route aliases. Keep admin-only navigation aligned with API authorization.

## Implementation rules

- Start with a frontend audit and focused UI/UX Pro Max design-system, UX or React searches.
- Use the shared page shell, date range selector, controls and semantic component standards. Prefer CSS tokens over route-specific hardcoded colors.
- Prioritize actual finance KPIs, settlement and profit trend, order status distribution, product performance, recent order activity, inventory and operational alerts. Use existing API payloads and retain finance reconciliation language.
- Maintain keyboard-visible focus, semantic controls, accurate accessible names, touch targets, labeled scrolling regions, and reduced motion. Use text alongside colored status indicators.
- Keep cards and mobile forms fluid. Check long product names, long order IDs, amounts, dense tables, drawers, error messages and short heights. Preserve focus on mobile navigation and dialogs.
- Preserve business logic, TikTok endpoints, historical costs, database schemas, profit formulas, authentication, permissions and existing capabilities. Keep external requests and production data out of mocked browser tests.

## Validation

Run `npm.cmd run test`, `npm.cmd run build`, and `npm.cmd run test:ui` in `sales-system/frontend` on Windows. Use linting if a configured lint script exists. Review all routes at 375, 650, 768, 1024 and 1440px, light and dark, including keyboard navigation and reduced motion. Check contrast, overflow, clipping, alignment, form and modal behavior. Record test outcomes and any verification gaps in the implementation report.
