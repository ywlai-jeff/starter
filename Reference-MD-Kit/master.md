# Master Task List

## 2026-12-04

### Planned

- No P3 development work remains planned.

### Completed

- Sorted task rows alphabetically by owner, prioritizing the selected Team Member's tasks.
- Added Maya and Jordan as selectable Team Member demo roles with access limited to tasks assigned to the selected person.
- Added a large completion celebration block covering 70% of the screen, with congratulations, emoji, and a close control.
- Added deadline views: Past is before today and excludes Done tasks; Current is today through 7 calendar days; Forward is more than 7 calendar days ahead.
- Added `agents.md` with required agent rules and file paths.
- Added `prd.md` with the product roadmap.
- Added `task.md` with planned development tickets.
- Added `bug.md` with a dated bug-log structure.
- Added `master.md` with planned and completed work.
- Broke the product request into prioritized P0-P4 development work on 2026-12-04.
- Implemented local task creation, required core fields, project and owner assignment, due dates, and status updates on 2026-12-04.
- Added editing for existing task details on 2026-12-04.
- Added rotating Green, Blue, and Red themes with an adjustable, locally saved interval on 2026-12-04.
- Added general comments to tasks on 2026-12-04.
- Added a local demo role selector and task attention flagging on 2026-12-04.
- Added manager feedback for flagged tasks on 2026-12-04.
- Added case-insensitive task search across title, owner, project, due date, and status on 2026-12-04.
- Added locally saved owner/project options and preserved intentionally empty task lists.
- Migrated legacy task statuses to To do, In progress, and Done while preserving task data.
- Added confirmed task deletion and completed Coordinator, Team Member, and Manager role controls.
- Added team progress counts and Manager overdue/flagged indicators.
- Aligned comment and Manager feedback composer sizing, spacing, and button presentation.
- Made saved Manager feedback a comment-style bullet above the blank Manager composer and readable by Coordinators and Team Members without edit controls.
- Added saved comment and Manager feedback history to the edit-task panel as read-only content.
- Made the main container expand up to 1600px; kept the task list within its panel, grouped Comments and Manager feedback in a responsive mini-table, and kept row action buttons on one line.
- Verified task CRUD, role restrictions, status migration, team progress, and Manager attention behavior using fictional browser test data.
- Added the static project Kanban dashboard and its Markdown synchronization rule.
