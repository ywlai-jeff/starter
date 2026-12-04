# Development Tickets

Priority legend: P0-P4 are product delivery priorities; OPS tracks project planning and documentation work.

| Priority | Date | Ticket | Acceptance value | Status |
|---|---|---|---|---|
| P0 | 2026-12-04 | Application foundation | Provide the single-page shell and browser local storage with fictional data. | Done |
| P0 | 2026-12-04 | Project groups and fictional starter data | Store project groups and reusable Owner/Project options locally; allow choosing saved options or entering new ones; seed fictional tasks only when no saved task list exists and preserve saved tasks, including an intentionally empty list. | Done |
| P0 | 2026-12-04 | Task data model | Store title, owner, project, due date, status, comments, flag, and manager feedback. | Done |
| P0 | 2026-12-04 | Status model | Use To do, In progress, and Done; map legacy statuses to the new values without losing task data. | Done |
| P1 | 2026-12-04 | Create, edit, and delete tasks | Let Priya (Coordinator) and the Manager add, rename, and delete any task; require confirmation before deleting. | Done |
| P1 | 2026-12-04 | Task assignment | Assign tasks to owners and project groups. | Done |
| P1 | 2026-12-04 | Role-aware task access | Let Leo, Maya, and Jordan select their Team Member demo views and rename, comment on, flag, and update status only for tasks assigned to the selected person; they cannot add or delete tasks. Priya (Coordinator) and the Manager can manage all tasks. This is a local demo behavior, not authentication. | Done |
| P1 | 2026-12-04 | Due dates | Add required due dates and task deadlines. | Done |
| P1 | 2026-12-04 | Status and closure | Allow selected Team Members to update the status of tasks assigned to them, including marking them Done. | Done |
| P2 | 2026-12-04 | Task comments | Allow general comments on every task; show saved comments in the edit-task panel and use a consistent input layout with Manager feedback. | Done |
| P2 | 2026-12-04 | Attention flagging | Allow Coordinators to flag any task and selected Team Members to flag tasks assigned to them; Managers can view the flag status using the local demo role selector. | Done |
| P2 | 2026-12-04 | Manager feedback | Let Managers add feedback to flagged tasks; show saved feedback as a bullet above the blank Manager composer, in the edit-task panel, and to Coordinators and Team Members without edit controls. Keep one current feedback value. | Done |
| P3 | 2026-12-04 | Search | Find tasks by title, owner, project, due date, and status. | Done |
| P3 | 2026-12-04 | Filters | Filter tasks by owner, project, status, due date, and flag; filters work with search. | Done |
| P3 | 2026-12-04 | Deadline views | Show Past deadlines before today excluding Done tasks, Current deadlines from today through 7 calendar days, and Forward deadlines more than 7 calendar days ahead. Each view combines with search and filters. | Done |
| P3 | 2026-12-04 | Team overview | Show overall To do, In progress, and Done counts to every demo role. | Done |
| P3 | 2026-12-04 | Manager attention views | Help Managers identify overdue tasks that are not Done and tasks flagged for attention. | Done |
| P3 | 2026-12-04 | Owner-sorted task list | Sort visible tasks alphabetically by owner; when Leo, Maya, or Jordan is selected, put that person's tasks first and sort the remaining owners alphabetically. | Done |
| P4 | 2026-12-04 | Acceptance verification | Verify Leo, Maya, and Jordan can manage only tasks assigned to the selected person; Coordinators and Managers can manage all tasks; every role can view team progress; and Managers can identify overdue and flagged tasks. | Done |
| P4 | 2026-12-04 | Dashboard theme cycle | Rotate Green, Blue, and Red themes every 10 seconds by default; allow a locally saved interval setting. | Done |
| P4 | 2026-12-04 | Responsive task list | Expand the main container to use available screen width up to 1600px; keep the task list within its panel, group Comments and Manager feedback in an even, responsive Discussion mini-table, and keep row action buttons together. | Done |
| OPS | 2026-12-04 | Project Kanban dashboard | Visualize development tickets and roadmap status in root `dashboard.html`; keep it synchronized with the tracking Markdown files. | Done |
| Optional | 2026-12-04 | Completion congratulations | Show a large 70%-screen celebration block with congratulations and emoji when a task changes to Done. | Done |

