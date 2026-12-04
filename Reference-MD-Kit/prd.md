# Product Requirements and Roadmap

## Product

Harbor Lane is a one-page task management web app for project coordinators, team members, and managers.

## Users

- Priya (Coordinator) creates, assigns, edits, and deletes tasks.
- Leo, Maya, and Jordan (Team Members) can rename tasks assigned to the selected person and update their status; they cannot add or delete tasks.
- Managers can manage all tasks, view team status, and identify overdue or attention-needed tasks.
- These selectable roles are local demo views, not login or security controls.

## Planned features

### Priority 0: Single-page foundation

1. Create the application shell and fictional local data.
2. Store tasks and project groups in browser local storage.
3. Define task fields: title, owner, project, due date, status, comments, flag, and manager feedback.
4. Use statuses: To do, In progress, and Done. When loading saved tasks, map legacy Not Started to To do, In Progress to In progress, Completed to Done, and Blocked to In progress.

### Priority 1: Core task management

1. Create, edit, and delete tasks; confirm before deleting.
2. Assign tasks to owners and project groups.
3. Set due dates.
4. Update task status and close completed tasks.

### Priority 2: Collaboration

1. Add general comments to every task and show saved comments in its edit-task panel.
2. Provide a local demo role selector for Coordinator, Team Member, and Manager views; it is not authentication.
3. Allow coordinators and team members to flag tasks requiring management attention, and let managers view flagged status.
4. Allow managers to provide feedback on flagged tasks; show saved feedback as a bullet above the blank Manager composer, in the edit-task panel, and to Coordinators and Team Members without edit controls. Keep one current feedback value per task.

### Priority 3: Search and views

1. Search tasks.
2. Filter tasks by owner, project, status, due date, and flag.
3. Show past, current, and forward-looking deadline views.
4. Show overall team progress and team status.
5. Identify overdue and flagged tasks for managers.
6. Sort tasks alphabetically by owner, showing the selected Team Member's own tasks first.

### Priority 4: Acceptance polish

1. Verify Leo, Maya, and Jordan can rename tasks assigned to the selected person and update their status, but cannot create or delete tasks or edit unassigned tasks.
2. Verify Priya and the Manager can create, edit, update, and delete all tasks.
3. Verify all users can view overall team progress.
4. Verify managers can identify overdue and flagged tasks.
5. Rotate the dashboard theme through Green, Blue, and Red every 10 seconds by default, with a locally saved interval setting.
6. Use a flexible main container up to 1600px to keep the task list readable and inside its panel; group Comments and Manager feedback in a responsive Discussion mini-table; keep row action buttons on one line.

### Nice-to-have features

- Congratulations after task completion.
- Virtual cookie rewards.
- User avatars.

## Constraints

- One-page application.
- Browser local storage only.
- No external database or internet data sharing.
- Fictional data only.
- Person review and approval required before file changes are retained.

