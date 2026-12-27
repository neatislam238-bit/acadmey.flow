# Project memory

## Product intent & audience

- Project: **AcademyFlow**, a school administration web app (cloned from `himaliyacatering-stack/acadmey.flow`).
- Target users: school administrators/staff managing students, classes, attendance, fees, staff, parent calls, reports, analytics, and settings.

## Brand personality & voice

- Professional, operational admin-dashboard product tone; no explicit brand identity yet.

## Visual design & UX direction

- Admin-dashboard layout: page-based navigation (students, classes, attendance, fees, staff, parent calls, reports, analytics, settings) plus a new Branches page (admin-only, in sidebar).
- Established patterns: standard refresh cycle reloads all data together; server errors surfaced in forms; failures shown as toasts; confirmation dialog for destructive actions.
- Active branch shown via an "Active Branch" panel in the sidebar under the logo and branch name next to page titles in the header; it is deliberately a display, not a switcher (server scopes requests to the signed-in staff member's branch).

## Decisions, constraints & rationale

- Git is blocked here; repo was extracted from a zip. Install/build verified.
- Architecture: React frontend + a Cloudflare Worker backend with its own DB, deployed by the original owners; frontend calls it at its public URL. It cannot be deployed/modified from this environment.
- No sign-up flow: the first admin account must be created directly in the backend's database.
- Fallback if the original backend is unreachable: migrate data to the bundled Supabase database to run fully locally.
- **Multi-Branch Phase 3 complete**: worker changes (survived) + re-applied frontend work (store, api client, types, app shell, Sidebar, BranchesPage, DeleteConfirmDialog archive-mode). Typecheck and production build pass. Features: list/add/edit/archive/restore branches; last active branch can't be archived (client message mirrors server rule).
- Branch switching for admins overseeing multiple campuses would require a server-side change first; current UI intentionally scoped out.
- Auth required (admin login) — keep credentials in secure storage only; never commit tokens or keys.

## Open questions & assumptions

- Keep the Cloudflare Worker backend or migrate to Supabase? Awaiting user confirmation.
- Has the first admin account been created in the backend DB? Login may fail until it exists.
- Whether the user will customize/rebrand the app is unknown.