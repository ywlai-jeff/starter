const storageKey = 'harbor-lane-tasks';
const ownerOptionsStorageKey = 'harbor-lane-owner-options';
const projectGroupsStorageKey = 'harbor-lane-project-groups';
const themeIntervalKey = 'harbor-lane-theme-interval-seconds';
const starterOwnerMigrations = {
  'starter-task-venue-check': { from: 'Sample Team Member', to: 'Leo' },
  'starter-task-supplies': { from: 'Sample Coordinator', to: 'Maya' },
  'starter-task-seating': { from: 'Sample Coordinator', to: 'Maya' },
  'starter-task-signs': { from: 'Sample Designer', to: 'Jordan' },
  'starter-task-schedule': { from: 'Sample Team Member', to: 'Leo' },
  'starter-task-sponsor': { from: 'Sample Coordinator', to: 'Maya' },
  'starter-task-photos': { from: 'Sample Designer', to: 'Jordan' },
  'starter-task-follow-up': { from: 'Sample Team Member', to: 'Leo' }
};
const legacySampleOwnerNames = {
  'Sample Team Member': 'Leo',
  'Sample Coordinator': 'Maya',
  'Sample Designer': 'Jordan'
};
const taskStatuses = ['To do', 'In progress', 'Done'];
const legacyTaskStatuses = {
  'Not Started': 'To do',
  'In Progress': 'In progress',
  'Completed': 'Done',
  'Blocked': 'In progress'
};
const themeNames = ['green', 'blue', 'red'];
const defaultThemeInterval = 10;
const minimumThemeInterval = 5;
const maximumThemeInterval = 2147483;
const themeForm = document.getElementById('theme-form');
const themeIntervalInput = document.getElementById('theme-interval');
const currentThemeLabel = document.getElementById('current-theme');
const themeStatus = document.getElementById('theme-status');
const currentRoleSelect = document.getElementById('current-role');
const taskForm = document.getElementById('task-form');
const taskFormHeading = document.getElementById('task-form-heading');
const taskSubmit = document.getElementById('task-submit');
const cancelEdit = document.getElementById('cancel-edit');
const taskHistory = document.getElementById('task-history');
const editCommentsHistory = document.getElementById('edit-comments-history');
const editFeedbackHistory = document.getElementById('edit-feedback-history');
const statusLine = document.getElementById('status-line');
const tasksTable = document.getElementById('tasks-table');
const tasksBody = document.getElementById('tasks-body');
const emptyTasks = document.getElementById('empty-tasks');
const noSearchResults = document.getElementById('no-search-results');
const taskSearch = document.getElementById('task-search');
const ownerFilter = document.getElementById('owner-filter');
const projectFilter = document.getElementById('project-filter');
const statusFilter = document.getElementById('status-filter');
const dueDateFilter = document.getElementById('due-date-filter');
const flagFilter = document.getElementById('flag-filter');
const clearFilters = document.getElementById('clear-filters');
const ownerOptionsList = document.getElementById('owner-options');
const projectOptionsList = document.getElementById('project-options');
const teamProgressItems = document.getElementById('team-progress-items');
const congratulationsOverlay = document.getElementById('congratulations-overlay');
const congratulationsTask = document.getElementById('congratulations-task');
const closeCongratulations = document.getElementById('close-congratulations');
let editingTaskId = null;
let currentRole = currentRoleSelect.selectedOptions[0].dataset.role;
let currentPerson = currentRoleSelect.selectedOptions[0].dataset.person;
let currentRoleValue = currentRoleSelect.value;
let themeIndex = 0;
let themeInterval = defaultThemeInterval;
let themeTimer;
let tasks;
let ownerOptions = [];
let projectGroups = [];

function loadThemeInterval() {
  const savedInterval = localStorage.getItem(themeIntervalKey);
  if (savedInterval === null) {
    return defaultThemeInterval;
  }

  const parsedInterval = Number(savedInterval);
  if (!Number.isInteger(parsedInterval) || parsedInterval < minimumThemeInterval || parsedInterval > maximumThemeInterval) {
    throw new Error('Saved interval must be a whole number from 5 to 2,147,483 seconds.');
  }
  return parsedInterval;
}

function showTheme(index) {
  const themeName = themeNames[index];
  document.documentElement.dataset.theme = themeName;
  currentThemeLabel.textContent = 'Current theme: ' + themeName[0].toUpperCase() + themeName.slice(1);
}

function startThemeTimer() {
  window.clearInterval(themeTimer);
  themeTimer = window.setInterval(function () {
    themeIndex = (themeIndex + 1) % themeNames.length;
    showTheme(themeIndex);
  }, themeInterval * 1000);
}

try {
  themeInterval = loadThemeInterval();
  themeStatus.textContent = 'Theme changes every ' + themeInterval + ' seconds.';
} catch (error) {
  themeStatus.textContent = 'Could not load saved interval. Using 10 seconds. ' + error.message;
}
themeIntervalInput.value = String(themeInterval);
showTheme(themeIndex);
startThemeTimer();

themeForm.addEventListener('submit', function (event) {
  event.preventDefault();
  if (!themeForm.reportValidity()) {
    return;
  }

  const nextInterval = themeIntervalInput.valueAsNumber;
  if (!Number.isInteger(nextInterval) || nextInterval < minimumThemeInterval || nextInterval > maximumThemeInterval) {
    themeStatus.textContent = 'Enter a whole number from 5 to 2,147,483 seconds.';
    return;
  }

  try {
    localStorage.setItem(themeIntervalKey, String(nextInterval));
    themeInterval = nextInterval;
    startThemeTimer();
    themeStatus.textContent = 'Theme changes every ' + themeInterval + ' seconds.';
  } catch (error) {
    themeStatus.textContent = 'Unable to save the interval: ' + error.message;
  }
});

function isTask(value) {
  return value &&
    typeof value.id === 'string' &&
    typeof value.title === 'string' &&
    typeof value.owner === 'string' &&
    typeof value.project === 'string' &&
    typeof value.dueDate === 'string' &&
    typeof value.status === 'string';
}

function normalizeTask(value) {
  if (!isTask(value)) {
    throw new Error('Saved task data has an unexpected format.');
  }
  let status = value.status;
  if (!taskStatuses.includes(status)) {
    if (!Object.prototype.hasOwnProperty.call(legacyTaskStatuses, status)) {
      throw new Error('A saved task has an unsupported status.');
    }
    status = legacyTaskStatuses[status];
  }
  const task = Object.assign({}, value, { status: status });
  if (task.comments === undefined) {
    task.comments = [];
  }
  if (!Array.isArray(task.comments) || !task.comments.every(function (comment) {
    return typeof comment === 'string';
  })) {
    throw new Error('A saved task has an invalid comments list.');
  }
  if (task.flagged === undefined) {
    task.flagged = false;
  }
  if (typeof task.flagged !== 'boolean') {
    throw new Error('A saved task has an invalid attention flag.');
  }
  if (task.managerFeedback === undefined) {
    task.managerFeedback = '';
  }
  if (typeof task.managerFeedback !== 'string') {
    throw new Error('A saved task has invalid manager feedback.');
  }
  return task;
}

function dateAfterDays(days) {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0')
  ].join('-');
}

function showCongratulations(taskTitle) {
  congratulationsTask.textContent = 'You completed: ' + taskTitle;
  congratulationsOverlay.hidden = false;
  closeCongratulations.focus();
}

function hideCongratulations() {
  congratulationsOverlay.hidden = true;
}

closeCongratulations.addEventListener('click', hideCongratulations);
congratulationsOverlay.addEventListener('click', function (event) {
  if (event.target === congratulationsOverlay) {
    hideCongratulations();
  }
});
document.addEventListener('keydown', function (event) {
  if (event.key === 'Escape' && !congratulationsOverlay.hidden) {
    hideCongratulations();
  }
});

function createStarterTasks() {
  return [
    {
      id: 'starter-task-venue-check',
      title: 'Review sample event checklist',
      owner: 'Leo',
      project: 'Harbor Lane Demo Event',
      dueDate: dateAfterDays(7),
      status: 'To do',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-supplies',
      title: 'Prepare sample welcome table',
      owner: 'Maya',
      project: 'Harbor Lane Demo Event',
      dueDate: dateAfterDays(10),
      status: 'In progress',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-seating',
      title: 'Create sample seating plan',
      owner: 'Maya',
      project: 'Harbor Lane Demo Event',
      dueDate: dateAfterDays(5),
      status: 'To do',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-signs',
      title: 'Design sample event signs',
      owner: 'Jordan',
      project: 'Harbor Lane Demo Event',
      dueDate: dateAfterDays(8),
      status: 'In progress',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-schedule',
      title: 'Confirm sample session schedule',
      owner: 'Leo',
      project: 'Summer Studio Meetup',
      dueDate: dateAfterDays(12),
      status: 'To do',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-sponsor',
      title: 'Prepare sample sponsor packet',
      owner: 'Maya',
      project: 'Summer Studio Meetup',
      dueDate: dateAfterDays(14),
      status: 'In progress',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-photos',
      title: 'Photograph sample table display',
      owner: 'Jordan',
      project: 'Harbor Lane Demo Event',
      dueDate: dateAfterDays(3),
      status: 'Done',
      comments: [],
      flagged: false,
      managerFeedback: ''
    },
    {
      id: 'starter-task-follow-up',
      title: 'Send sample follow-up message',
      owner: 'Leo',
      project: 'Summer Studio Meetup',
      dueDate: dateAfterDays(15),
      status: 'To do',
      comments: [],
      flagged: false,
      managerFeedback: ''
    }
  ];
}

function uniqueOptions(values) {
  const options = [];
  values.forEach(function (value) {
    const option = value.trim();
    const normalizedOption = option.toLowerCase();
    if (option && !options.some(function (existingOption) {
      return existingOption.toLowerCase() === normalizedOption;
    })) {
      options.push(option);
    }
  });
  return options;
}

function loadOptionList(key, taskValues, label) {
  const savedOptions = localStorage.getItem(key);
  let options = [];
  if (savedOptions !== null) {
    const parsedOptions = JSON.parse(savedOptions);
    if (!Array.isArray(parsedOptions) || !parsedOptions.every(function (option) {
      return typeof option === 'string';
    })) {
      throw new Error('Saved ' + label + ' options have an unexpected format.');
    }
    options = parsedOptions;
  }

  const mergedOptions = uniqueOptions(options.concat(taskValues));
  if (savedOptions === null || JSON.stringify(mergedOptions) !== JSON.stringify(options)) {
    localStorage.setItem(key, JSON.stringify(mergedOptions));
  }
  return mergedOptions;
}

function migrateStarterOwnerNames(tasks) {
  let changed = false;
  const migratedTasks = tasks.map(function (task) {
    const migration = starterOwnerMigrations[task.id];
    if (!migration || task.owner !== migration.from) {
      return task;
    }
    changed = true;
    return Object.assign({}, task, { owner: migration.to });
  });
  return { tasks: migratedTasks, changed: changed };
}

function migrateStarterOwnerOptions(options, tasks) {
  return uniqueOptions(options.map(function (option) {
    const replacement = legacySampleOwnerNames[option];
    if (!replacement) {
      return option;
    }
    const usedByOtherTask = tasks.some(function (task) {
      return !starterOwnerMigrations[task.id] &&
        task.owner.trim().toLowerCase() === option.toLowerCase();
    });
    return usedByOtherTask ? option : replacement;
  }));
}

function loadTasks() {
  const savedTasks = localStorage.getItem(storageKey);
  let loadedTasks;
  let shouldSaveTasks = savedTasks === null;
  if (savedTasks === null) {
    loadedTasks = createStarterTasks();
  } else {
    const parsedTasks = JSON.parse(savedTasks);
    if (!Array.isArray(parsedTasks)) {
      throw new Error('Saved task data has an unexpected format.');
    }
    const isOriginalStarterSet = parsedTasks.length === 2 &&
      parsedTasks.every(function (task) {
        return task && (
          task.id === 'starter-task-venue-check' ||
          task.id === 'starter-task-supplies'
        );
      });
    if (isOriginalStarterSet) {
      loadedTasks = createStarterTasks();
      shouldSaveTasks = true;
    } else {
      loadedTasks = parsedTasks.map(normalizeTask);
      shouldSaveTasks = JSON.stringify(parsedTasks) !== JSON.stringify(loadedTasks);
    }
  }

  const ownerMigration = migrateStarterOwnerNames(loadedTasks);
  loadedTasks = ownerMigration.tasks;
  shouldSaveTasks = shouldSaveTasks || ownerMigration.changed;

  const loadedOwnerOptions = loadOptionList(
    ownerOptionsStorageKey,
    loadedTasks.map(function (task) { return task.owner; }),
    'owner'
  );
  ownerOptions = migrateStarterOwnerOptions(loadedOwnerOptions, loadedTasks);
  if (JSON.stringify(ownerOptions) !== JSON.stringify(loadedOwnerOptions)) {
    localStorage.setItem(ownerOptionsStorageKey, JSON.stringify(ownerOptions));
  }
  projectGroups = loadOptionList(
    projectGroupsStorageKey,
    loadedTasks.map(function (task) { return task.project; }),
    'project'
  );
  if (shouldSaveTasks) {
    saveTasks(loadedTasks);
  }
  return loadedTasks;
}

function saveTasks(nextTasks) {
  localStorage.setItem(storageKey, JSON.stringify(nextTasks));
}

function saveOptionLists(nextOwnerOptions, nextProjectGroups) {
  localStorage.setItem(ownerOptionsStorageKey, JSON.stringify(nextOwnerOptions));
  localStorage.setItem(projectGroupsStorageKey, JSON.stringify(nextProjectGroups));
}

function addOption(options, value) {
  if (options.some(function (option) {
    return option.toLowerCase() === value.toLowerCase();
  })) {
    return options;
  }
  return options.concat(value);
}

function renderOptionList(listElement, options) {
  listElement.replaceChildren();
  options.forEach(function (value) {
    const option = document.createElement('option');
    option.value = value;
    listElement.appendChild(option);
  });
}

function renderTaskOptions() {
  renderOptionList(ownerOptionsList, ownerOptions);
  renderOptionList(projectOptionsList, projectGroups);
  updateFilterOptions(ownerFilter, ownerOptions, 'All owners');
  updateFilterOptions(projectFilter, projectGroups, 'All projects');
}

function updateFilterOptions(select, values, allLabel) {
  const selectedValue = select.value;
  select.replaceChildren();
  const allOption = document.createElement('option');
  allOption.value = '';
  allOption.textContent = allLabel;
  select.appendChild(allOption);
  values.slice().sort(function (a, b) {
    return a.localeCompare(b);
  }).forEach(function (value) {
    const option = document.createElement('option');
    option.value = value;
    option.textContent = value;
    select.appendChild(option);
  });
  if (values.includes(selectedValue)) {
    select.value = selectedValue;
  }
}

function isAssignedToCurrentTeamMember(task) {
  return task.owner.trim().toLowerCase() === currentPerson.toLowerCase();
}

function canManageTask(task) {
  return currentRole !== 'Team Member' || isAssignedToCurrentTeamMember(task);
}

function canCreateTasks() {
  return currentRole !== 'Team Member';
}

function canDeleteTasks() {
  return currentRole !== 'Team Member';
}

function renderHistory(container, messages, emptyMessage) {
  container.replaceChildren();
  if (messages.length > 0) {
    container.appendChild(createMessageList(messages));
    return;
  }

  const emptyHistory = document.createElement('p');
  emptyHistory.className = 'feedback-hint';
  emptyHistory.textContent = emptyMessage;
  container.appendChild(emptyHistory);
}

function updateTaskFormAccess() {
  const isTeamMember = currentRole === 'Team Member';
  const selectedTask = Array.isArray(tasks)
    ? tasks.find(function (task) { return task.id === editingTaskId; })
    : null;
  const canEditForm = !isTeamMember || (selectedTask && isAssignedToCurrentTeamMember(selectedTask));
  taskHistory.hidden = !selectedTask;
  if (selectedTask) {
    renderHistory(editCommentsHistory, selectedTask.comments, 'No comments yet.');
    renderHistory(
      editFeedbackHistory,
      selectedTask.managerFeedback ? [selectedTask.managerFeedback] : [],
      'No manager feedback yet.'
    );
  }
  taskForm.elements.namedItem('title').disabled = !canEditForm;
  taskForm.elements.namedItem('owner').disabled = isTeamMember;
  taskForm.elements.namedItem('project').disabled = isTeamMember;
  taskForm.elements.namedItem('dueDate').disabled = isTeamMember;
  taskForm.elements.namedItem('status').disabled = isTeamMember;
  taskSubmit.hidden = isTeamMember && editingTaskId === null;
  taskSubmit.disabled = !canEditForm;
  cancelEdit.hidden = editingTaskId === null;

  if (editingTaskId !== null) {
    taskFormHeading.textContent = isTeamMember ? 'Rename assigned task' : 'Edit task';
    taskSubmit.textContent = 'Save changes';
  } else if (isTeamMember) {
    taskFormHeading.textContent = 'Update assigned tasks';
    taskSubmit.textContent = 'Save changes';
  } else {
    taskFormHeading.textContent = 'Add a task';
    taskSubmit.textContent = 'Add task';
  }
}

function renderTeamProgress(tasks) {
  teamProgressItems.replaceChildren();
  taskStatuses.forEach(function (status) {
    const count = tasks.filter(function (task) {
      return task.status === status;
    }).length;
    const card = document.createElement('div');
    card.className = 'progress-card';
    const number = document.createElement('strong');
    number.textContent = String(count);
    const label = document.createElement('span');
    label.textContent = status;
    card.appendChild(number);
    card.appendChild(label);
    teamProgressItems.appendChild(card);
  });
}

function createMessageList(messages) {
  const list = document.createElement('ul');
  list.className = 'task-comments';
  messages.forEach(function (message) {
    const item = document.createElement('li');
    item.textContent = message;
    list.appendChild(item);
  });
  return list;
}

function isOverdue(task) {
  return task.status !== 'Done' && task.dueDate < dateAfterDays(0);
}

function addCell(row, value) {
  const cell = document.createElement('td');
  cell.textContent = value;
  row.appendChild(cell);
}

function renderTasks(tasks) {
  tasksBody.replaceChildren();
  const searchQuery = taskSearch.value.trim().toLowerCase();
  const selectedOwner = ownerFilter.value;
  const selectedProject = projectFilter.value;
  const selectedStatus = statusFilter.value;
  const selectedDueDate = dueDateFilter.value;
  const selectedFlag = flagFilter.value;
  const visibleTasks = tasks.filter(function (task) {
    const matchesSearch = [
      task.title,
      task.owner,
      task.project,
      task.dueDate,
      task.status
    ].some(function (value) {
      return value.toLowerCase().includes(searchQuery);
    });
    const matchesOwner = !selectedOwner ||
      task.owner.toLowerCase() === selectedOwner.toLowerCase();
    const matchesProject = !selectedProject ||
      task.project.toLowerCase() === selectedProject.toLowerCase();
    const matchesStatus = !selectedStatus || task.status === selectedStatus;
    const matchesFlag = !selectedFlag ||
      (selectedFlag === 'flagged' && task.flagged) ||
      (selectedFlag === 'not-flagged' && !task.flagged);
    const today = dateAfterDays(0);
    const nextSevenDays = dateAfterDays(7);
    const matchesDueDate = !selectedDueDate ||
      (selectedDueDate === 'past' && task.status !== 'Done' && task.dueDate < today) ||
      (selectedDueDate === 'current' && task.dueDate >= today && task.dueDate <= nextSevenDays) ||
      (selectedDueDate === 'forward' && task.dueDate > nextSevenDays);
    return matchesSearch && matchesOwner && matchesProject &&
      matchesStatus && matchesDueDate && matchesFlag;
  });
  visibleTasks.sort(function (left, right) {
    const leftIsCurrentTeamMember = currentRole === 'Team Member' &&
      isAssignedToCurrentTeamMember(left);
    const rightIsCurrentTeamMember = currentRole === 'Team Member' &&
      isAssignedToCurrentTeamMember(right);
    if (leftIsCurrentTeamMember !== rightIsCurrentTeamMember) {
      return leftIsCurrentTeamMember ? -1 : 1;
    }
    return left.owner.localeCompare(right.owner, undefined, { sensitivity: 'base' });
  });
  visibleTasks.forEach(function (task) {
    const row = document.createElement('tr');
    row.classList.toggle('done', task.status === 'Done');
    const canManage = canManageTask(task);
    addCell(row, task.title);
    addCell(row, task.owner);
    addCell(row, task.project);
    addCell(row, task.dueDate);
    const statusCell = document.createElement('td');
    const statusSelect = document.createElement('select');
    statusSelect.setAttribute('aria-label', 'Status for ' + task.title);
    statusSelect.dataset.taskId = task.id;
    taskStatuses.forEach(function (status) {
      const option = document.createElement('option');
      option.value = status;
      option.textContent = status;
      statusSelect.appendChild(option);
    });
    statusSelect.value = task.status;
    statusSelect.disabled = !canManage;
    statusCell.appendChild(statusSelect);
    row.appendChild(statusCell);

    const flagCell = document.createElement('td');
    if (currentRole === 'Manager') {
      if (task.flagged) {
        const flaggedBadge = document.createElement('span');
        flaggedBadge.className = 'badge attention';
        flaggedBadge.textContent = 'Flagged';
        flagCell.appendChild(flaggedBadge);
      }
      if (isOverdue(task)) {
        const overdueBadge = document.createElement('span');
        overdueBadge.className = 'badge overdue';
        overdueBadge.textContent = 'Overdue';
        flagCell.appendChild(overdueBadge);
      }
      if (!task.flagged && !isOverdue(task)) {
        const noAttention = document.createElement('span');
        noAttention.textContent = 'No attention needed';
        flagCell.appendChild(noAttention);
      }
    } else if (canManage) {
      const flagLabel = document.createElement('label');
      flagLabel.className = 'check';
      const flagInput = document.createElement('input');
      flagInput.type = 'checkbox';
      flagInput.checked = task.flagged;
      flagInput.dataset.taskId = task.id;
      flagInput.setAttribute('aria-label', 'Flag ' + task.title + ' for management attention');
      flagLabel.appendChild(flagInput);
      flagLabel.appendChild(document.createTextNode('Flag for attention'));
      flagCell.appendChild(flagLabel);
    } else {
      const assignmentNote = document.createElement('span');
      assignmentNote.className = 'feedback-hint';
      assignmentNote.textContent = 'Not assigned to ' + currentPerson;
      flagCell.appendChild(assignmentNote);
    }
    row.appendChild(flagCell);

    const commentsCell = document.createElement('td');
    if (task.comments.length > 0) {
      commentsCell.appendChild(createMessageList(task.comments));
    } else {
      const noComments = document.createElement('p');
      noComments.className = 'no-comments';
      noComments.textContent = 'No comments yet.';
      commentsCell.appendChild(noComments);
    }

    if (canManage) {
      const commentForm = document.createElement('form');
      commentForm.className = 'comment-form task-entry-form';
      commentForm.dataset.taskId = task.id;
      const commentInput = document.createElement('textarea');
      commentInput.rows = 2;
      commentInput.required = true;
      commentInput.setAttribute('aria-label', 'New comment for ' + task.title);
      const commentButton = document.createElement('button');
      commentButton.type = 'submit';
      commentButton.className = 'secondary';
      commentButton.textContent = 'Add comment';
      commentForm.appendChild(commentInput);
      commentForm.appendChild(commentButton);
      commentsCell.appendChild(commentForm);
    }
    const feedbackCell = document.createElement('td');
    if (currentRole === 'Manager' && task.flagged) {
      if (task.managerFeedback) {
        feedbackCell.appendChild(createMessageList([task.managerFeedback]));
      }

      const feedbackForm = document.createElement('form');
      feedbackForm.className = 'feedback-form task-entry-form';
      feedbackForm.dataset.taskId = task.id;
      const feedbackInput = document.createElement('textarea');
      feedbackInput.rows = 2;
      feedbackInput.required = true;
      feedbackInput.setAttribute('aria-label', 'New manager feedback for ' + task.title);
      const feedbackButton = document.createElement('button');
      feedbackButton.type = 'submit';
      feedbackButton.className = 'secondary';
      feedbackButton.textContent = 'Save feedback';
      feedbackForm.appendChild(feedbackInput);
      feedbackForm.appendChild(feedbackButton);
      feedbackCell.appendChild(feedbackForm);
    } else if (task.managerFeedback) {
      feedbackCell.appendChild(createMessageList([task.managerFeedback]));
      const feedbackHint = document.createElement('p');
      feedbackHint.className = 'feedback-hint';
      feedbackHint.textContent = currentRole === 'Manager'
        ? 'Task is not currently flagged; saved feedback is read-only.'
        : 'Read-only Manager feedback.';
      feedbackCell.appendChild(feedbackHint);
    } else {
      const feedbackHint = document.createElement('p');
      feedbackHint.className = 'feedback-hint';
      feedbackHint.textContent = currentRole === 'Manager'
        ? 'Flag this task to request manager feedback.'
        : 'No manager feedback yet.';
      feedbackCell.appendChild(feedbackHint);
    }
    const discussionCell = document.createElement('td');
    discussionCell.className = 'discussion-cell';
    const discussionTable = document.createElement('table');
    discussionTable.className = 'discussion-table';
    const discussionColumns = document.createElement('colgroup');
    const commentsColumn = document.createElement('col');
    const feedbackColumn = document.createElement('col');
    commentsColumn.style.width = '50%';
    feedbackColumn.style.width = '50%';
    discussionColumns.appendChild(commentsColumn);
    discussionColumns.appendChild(feedbackColumn);
    const discussionHead = document.createElement('thead');
    const discussionHeaderRow = document.createElement('tr');
    const commentsHeading = document.createElement('th');
    commentsHeading.scope = 'col';
    commentsHeading.textContent = 'Comments';
    const feedbackHeading = document.createElement('th');
    feedbackHeading.scope = 'col';
    feedbackHeading.textContent = 'Manager feedback';
    discussionHeaderRow.appendChild(commentsHeading);
    discussionHeaderRow.appendChild(feedbackHeading);
    discussionHead.appendChild(discussionHeaderRow);
    const discussionBody = document.createElement('tbody');
    const discussionRow = document.createElement('tr');
    discussionRow.appendChild(commentsCell);
    discussionRow.appendChild(feedbackCell);
    discussionBody.appendChild(discussionRow);
    discussionTable.appendChild(discussionColumns);
    discussionTable.appendChild(discussionHead);
    discussionTable.appendChild(discussionBody);
    discussionCell.appendChild(discussionTable);
    row.appendChild(discussionCell);

    const actionsCell = document.createElement('td');
    actionsCell.className = 'task-actions';
    if (canManage) {
      const editButton = document.createElement('button');
      editButton.type = 'button';
      editButton.className = 'secondary';
      editButton.textContent = 'Edit';
      editButton.setAttribute('aria-label', 'Edit ' + task.title);
      editButton.dataset.taskId = task.id;
      editButton.dataset.action = 'edit';
      actionsCell.appendChild(editButton);
    }
    if (canDeleteTasks()) {
      const deleteButton = document.createElement('button');
      deleteButton.type = 'button';
      deleteButton.className = 'secondary danger';
      deleteButton.textContent = 'Delete';
      deleteButton.setAttribute('aria-label', 'Delete ' + task.title);
      deleteButton.dataset.taskId = task.id;
      deleteButton.dataset.action = 'delete';
      actionsCell.appendChild(deleteButton);
    }
    row.appendChild(actionsCell);
    tasksBody.appendChild(row);
  });

  const hasTasks = tasks.length > 0;
  const hasVisibleTasks = visibleTasks.length > 0;
  tasksTable.hidden = !hasVisibleTasks;
  emptyTasks.hidden = hasTasks;
  noSearchResults.hidden = !hasTasks || hasVisibleTasks;
  renderTeamProgress(tasks);
}

function resetTaskForm() {
  taskForm.reset();
  editingTaskId = null;
  updateTaskFormAccess();
}

try {
  tasks = loadTasks();
  renderTaskOptions();
  updateTaskFormAccess();
  renderTasks(tasks);
  statusLine.textContent = 'Tasks are saved in this browser only.';
} catch (error) {
  taskForm.hidden = true;
  emptyTasks.hidden = true;
  taskSearch.disabled = true;
  noSearchResults.hidden = true;
  statusLine.textContent = 'Unable to load saved tasks: ' + error.message;
}

taskSearch.addEventListener('input', function () {
  if (Array.isArray(tasks)) {
    renderTasks(tasks);
  }
});

[ownerFilter, projectFilter, statusFilter, dueDateFilter, flagFilter].forEach(function (control) {
  control.addEventListener('change', function () {
    if (Array.isArray(tasks)) {
      renderTasks(tasks);
    }
  });
});

clearFilters.addEventListener('click', function () {
  taskSearch.value = '';
  ownerFilter.value = '';
  projectFilter.value = '';
  statusFilter.value = '';
  dueDateFilter.value = '';
  flagFilter.value = '';
  if (Array.isArray(tasks)) {
    renderTasks(tasks);
  }
});

taskForm.addEventListener('submit', function (event) {
  event.preventDefault();
  if (!taskForm.reportValidity()) {
    return;
  }

  const formData = new FormData(taskForm);
  const submittedTitle = formData.get('title');
  const title = typeof submittedTitle === 'string' ? submittedTitle.trim() : '';
  const currentTask = editingTaskId === null
    ? null
    : tasks.find(function (task) {
      return task.id === editingTaskId;
    });
  if (editingTaskId !== null && !currentTask) {
    statusLine.textContent = 'Unable to find the task being edited.';
    return;
  }
  if (currentRole === 'Team Member' && (!currentTask || !isAssignedToCurrentTeamMember(currentTask))) {
    statusLine.textContent = currentPerson + ' can only rename tasks assigned to ' + currentPerson + '.';
    return;
  }
  if (editingTaskId === null && !canCreateTasks()) {
    statusLine.textContent = 'Only Priya or the Manager can add tasks.';
    return;
  }

  const taskFields = currentRole === 'Team Member'
    ? {
      title: title,
      owner: currentTask.owner,
      project: currentTask.project,
      dueDate: currentTask.dueDate,
      status: currentTask.status
    }
    : {
      title: title,
      owner: formData.get('owner').trim(),
      project: formData.get('project').trim(),
      dueDate: formData.get('dueDate'),
      status: formData.get('status')
    };
  if (!taskFields.title || !taskFields.owner || !taskFields.project) {
    statusLine.textContent = 'Enter a title, owner, and project.';
    return;
  }

  const nextTask = currentTask
    ? Object.assign({}, currentTask, taskFields)
    : Object.assign({
      id: String(Date.now()) + '-' + Math.random().toString(36).slice(2),
      comments: [],
      flagged: false,
      managerFeedback: ''
    }, taskFields);
  const nextTasks = currentTask
    ? tasks.map(function (task) {
      return task.id === currentTask.id ? nextTask : task;
    })
    : tasks.concat(nextTask);
  const nextOwnerOptions = addOption(ownerOptions, taskFields.owner);
  const nextProjectGroups = addOption(projectGroups, taskFields.project);
  try {
    saveOptionLists(nextOwnerOptions, nextProjectGroups);
    saveTasks(nextTasks);
    ownerOptions = nextOwnerOptions;
    projectGroups = nextProjectGroups;
    tasks = nextTasks;
    renderTaskOptions();
    renderTasks(tasks);
    const wasEditing = currentTask !== null;
    resetTaskForm();
    statusLine.textContent = wasEditing
      ? 'Task updated and saved in this browser.'
      : 'Task added and saved in this browser.';
    if (wasEditing && currentTask.status !== 'Done' && taskFields.status === 'Done') {
      showCongratulations(taskFields.title);
    }
  } catch (error) {
    statusLine.textContent = 'Unable to save the task: ' + error.message;
  }
});

tasksBody.addEventListener('click', function (event) {
  const actionButton = event.target;
  if (!(actionButton instanceof HTMLButtonElement)) {
    return;
  }

  const task = tasks.find(function (item) {
    return item.id === actionButton.dataset.taskId;
  });
  if (!task) {
    statusLine.textContent = 'Unable to find the selected task.';
    return;
  }

  if (actionButton.dataset.action === 'delete') {
    if (!canDeleteTasks()) {
      statusLine.textContent = 'Only Priya or the Manager can delete tasks.';
      return;
    }
    if (!window.confirm('Delete this task? This cannot be undone.')) {
      return;
    }

    const nextTasks = tasks.filter(function (item) {
      return item.id !== task.id;
    });
    try {
      saveTasks(nextTasks);
      tasks = nextTasks;
      if (editingTaskId === task.id) {
        resetTaskForm();
      }
      renderTasks(tasks);
      statusLine.textContent = 'Task deleted and removed from this browser.';
    } catch (error) {
      statusLine.textContent = 'Unable to delete the task: ' + error.message;
    }
    return;
  }

  if (actionButton.dataset.action !== 'edit' || !canManageTask(task)) {
    statusLine.textContent = 'You can only edit tasks assigned to you.';
    return;
  }
  taskForm.elements.namedItem('title').value = task.title;
  taskForm.elements.namedItem('owner').value = task.owner;
  taskForm.elements.namedItem('project').value = task.project;
  taskForm.elements.namedItem('dueDate').value = task.dueDate;
  taskForm.elements.namedItem('status').value = task.status;
  editingTaskId = task.id;
  updateTaskFormAccess();
  statusLine.textContent = currentRole === 'Team Member'
    ? 'Rename this task, then save your changes.'
    : 'Update the task details, then save your changes.';
  taskForm.elements.namedItem('title').focus();
});

tasksBody.addEventListener('submit', function (event) {
  const commentForm = event.target;
  if (!(commentForm instanceof HTMLFormElement) || !commentForm.classList.contains('comment-form')) {
    return;
  }
  event.preventDefault();
  if (!commentForm.reportValidity()) {
    return;
  }

  const commentInput = commentForm.querySelector('textarea');
  const comment = commentInput.value.trim();
  if (!comment) {
    statusLine.textContent = 'Enter a comment before adding it.';
    return;
  }

  const currentTask = tasks.find(function (task) {
    return task.id === commentForm.dataset.taskId;
  });
  if (!currentTask) {
    statusLine.textContent = 'Unable to find the task for this comment.';
    return;
  }
  if (!canManageTask(currentTask)) {
    statusLine.textContent = currentPerson + ' can only comment on tasks assigned to ' + currentPerson + '.';
    return;
  }

  const nextTasks = tasks.map(function (task) {
    return task.id === currentTask.id
      ? Object.assign({}, task, { comments: task.comments.concat(comment) })
      : task;
  });
  try {
    saveTasks(nextTasks);
    tasks = nextTasks;
    renderTasks(tasks);
    updateTaskFormAccess();
    statusLine.textContent = 'Comment added and saved in this browser.';
  } catch (error) {
    statusLine.textContent = 'Unable to save the comment: ' + error.message;
  }
});

tasksBody.addEventListener('submit', function (event) {
  const feedbackForm = event.target;
  if (!(feedbackForm instanceof HTMLFormElement) || !feedbackForm.classList.contains('feedback-form')) {
    return;
  }
  event.preventDefault();
  if (currentRole !== 'Manager') {
    statusLine.textContent = 'Only the Manager demo role can save manager feedback.';
    return;
  }
  if (!feedbackForm.reportValidity()) {
    return;
  }

  const feedbackInput = feedbackForm.querySelector('textarea');
  const feedback = feedbackInput.value.trim();
  if (!feedback) {
    statusLine.textContent = 'Enter feedback before saving.';
    return;
  }

  const currentTask = tasks.find(function (task) {
    return task.id === feedbackForm.dataset.taskId;
  });
  if (!currentTask || !currentTask.flagged) {
    statusLine.textContent = 'Manager feedback can only be saved for flagged tasks.';
    return;
  }

  const nextTasks = tasks.map(function (task) {
    return task.id === currentTask.id
      ? Object.assign({}, task, { managerFeedback: feedback })
      : task;
  });
  try {
    saveTasks(nextTasks);
    tasks = nextTasks;
    renderTasks(tasks);
    updateTaskFormAccess();
    statusLine.textContent = 'Manager feedback saved in this browser.';
  } catch (error) {
    statusLine.textContent = 'Unable to save manager feedback: ' + error.message;
  }
});

cancelEdit.addEventListener('click', function () {
  resetTaskForm();
  statusLine.textContent = 'Task editing cancelled.';
});

currentRoleSelect.addEventListener('change', function () {
  if (!Array.isArray(tasks)) {
    currentRoleSelect.value = currentRoleValue;
    statusLine.textContent = 'Unable to change the demo role until tasks load.';
    return;
  }
  const selectedRoleOption = currentRoleSelect.selectedOptions[0];
  currentRole = selectedRoleOption.dataset.role;
  currentPerson = selectedRoleOption.dataset.person;
  currentRoleValue = currentRoleSelect.value;
  if (editingTaskId !== null) {
    const editingTask = tasks.find(function (task) {
      return task.id === editingTaskId;
    });
    if (!editingTask || !canManageTask(editingTask)) {
      resetTaskForm();
    }
  }
  updateTaskFormAccess();
  renderTasks(tasks);
  statusLine.textContent = 'Demo role changed to ' + selectedRoleOption.textContent + '.';
});

tasksBody.addEventListener('change', function (event) {
  const control = event.target;
  if (control instanceof HTMLSelectElement) {
    const currentTask = tasks.find(function (task) {
      return task.id === control.dataset.taskId;
    });
    if (!currentTask) {
      return;
    }
    if (!canManageTask(currentTask)) {
      control.value = currentTask.status;
      statusLine.textContent = currentPerson + ' can only update tasks assigned to ' + currentPerson + '.';
      return;
    }

    const nextTasks = tasks.map(function (task) {
      return task.id === currentTask.id
        ? Object.assign({}, task, { status: control.value })
        : task;
    });
    try {
      saveTasks(nextTasks);
      tasks = nextTasks;
      if (editingTaskId === currentTask.id) {
        taskForm.elements.namedItem('status').value = control.value;
      }
      renderTasks(tasks);
      statusLine.textContent = 'Task status updated and saved in this browser.';
      if (currentTask.status !== 'Done' && control.value === 'Done') {
        showCongratulations(currentTask.title);
      }
    } catch (error) {
      control.value = currentTask.status;
      statusLine.textContent = 'Unable to save the task status: ' + error.message;
    }
    return;
  }

  if (!(control instanceof HTMLInputElement) || control.type !== 'checkbox') {
    return;
  }
  if (currentRole === 'Manager') {
    control.checked = false;
    statusLine.textContent = 'Only coordinators and team members can flag tasks.';
    return;
  }

  const currentTask = tasks.find(function (task) {
    return task.id === control.dataset.taskId;
  });
  if (!currentTask) {
    return;
  }
  if (!canManageTask(currentTask)) {
    control.checked = currentTask.flagged;
    statusLine.textContent = currentPerson + ' can only flag tasks assigned to ' + currentPerson + '.';
    return;
  }

  const nextTasks = tasks.map(function (task) {
    return task.id === currentTask.id
      ? Object.assign({}, task, { flagged: control.checked })
      : task;
  });
  try {
    saveTasks(nextTasks);
    tasks = nextTasks;
    statusLine.textContent = control.checked
      ? 'Task flagged for management attention.'
      : 'Task removed from management attention.';
  } catch (error) {
    control.checked = currentTask.flagged;
    statusLine.textContent = 'Unable to save the attention flag: ' + error.message;
  }
});
