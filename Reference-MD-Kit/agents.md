# Agent Rules

Every agent must read these files before making or approving changes:

- `prd.md`
- `task.md`
- `bug.md`
- `master.md`
- `../dashboard.html`

Rules:

- Do not add features that are not in `prd.md`.
- Keep the application on one page.
- Use plain HTML, CSS, and JavaScript only.
- Store data only in browser local storage.
- Use fictional data only.
- Do not send, publish, upload, or share application data.
- Make small, focused changes.
- A person must review and approve every file change before it is retained.
- Update `task.md`, `bug.md`, and `master.md` when relevant work changes.
- For every project task or request/action that changes files, scope, priorities, tickets, roadmap, or status, update the applicable Markdown tracking files and the root `dashboard.html` in the same change.
- Treat the Markdown tracking files as the source of truth and keep `dashboard.html` synchronized with their tickets, roadmap items, priorities, and statuses.
- The project dashboard tracks development work only; do not read or display tasks from the app's browser local storage.
- Requests or discussion that do not change project work do not require tracking-file or dashboard updates.

