
/**
 * Taskly — Interactive To-Do List
 * Data is stored locally using localStorage.
 */

"use strict";

const STORAGE_KEY = "tasks";
const FILTER_KEY = "filter";
const THEME_KEY = "theme";

const elements = {
  list: document.getElementById("list"),
  form: document.getElementById("form"),
  input: document.getElementById("text"),
  error: document.getElementById("error"),
  empty: document.getElementById("empty"),
  count: document.getElementById("count"),
  percent: document.getElementById("percent"),
  fill: document.getElementById("fill"),
  progressBar: document.getElementById("progress-bar"),
  clear: document.getElementById("clear"),
  theme: document.getElementById("theme"),
  themeIcon: document.getElementById("theme-icon"),
  date: document.getElementById("date")
};

// Read data safely from localStorage
function readStorage(key, fallback) {
  try {
    const savedValue = localStorage.getItem(key);
    return savedValue === null ? fallback : JSON.parse(savedValue);
  } catch (error) {
    console.warn(`Could not read "${key}".`, error);
    return fallback;
  }
}

// Save data safely to localStorage
function writeStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (error) {
    console.warn(`Could not save "${key}".`, error);
    return false;
  }
}

// Load and validate tasks
function loadTasks() {
  const savedTasks = readStorage(STORAGE_KEY, []);

  if (!Array.isArray(savedTasks)) return [];

  return savedTasks.filter((task) =>
    task &&
    (typeof task.id === "number" || typeof task.id === "string") &&
    typeof task.text === "string" &&
    typeof task.done === "boolean"
  );
}

// Application state
let tasks = loadTasks();
let currentFilter = readStorage(FILTER_KEY, "all");
let editingId = null;

if (!["all", "active", "done"].includes(currentFilter)) {
  currentFilter = "all";
}

function saveTasks() {
  writeStorage(STORAGE_KEY, tasks);
}

// Get tasks according to selected filter
function getVisibleTasks() {
  if (currentFilter === "active") {
    return tasks.filter((task) => !task.done);
  }

  if (currentFilter === "done") {
    return tasks.filter((task) => task.done);
  }

  return tasks;
}

// Create individual task elements
function createTaskElement(task) {
  const item = document.createElement("li");
  item.className = `task-item${task.done ? " is-done" : ""}`;
  item.dataset.id = String(task.id);

  const checkbox = document.createElement("input");
  checkbox.type = "checkbox";
  checkbox.className = "task-checkbox";
  checkbox.checked = task.done;
  checkbox.dataset.action = "toggle";
  checkbox.setAttribute(
    "aria-label",
    `${task.done ? "Mark" : "Complete"} task: ${task.text}`
  );

  item.append(checkbox);

  if (task.id === editingId) {
    const editInput = document.createElement("input");
    editInput.type = "text";
    editInput.className = "edit-input";
    editInput.maxLength = 120;
    editInput.value = task.text;
    editInput.dataset.action = "edit-field";
    editInput.setAttribute("aria-label", "Edit task");

    item.append(editInput);
  } else {
    const label = document.createElement("button");
    label.type = "button";
    label.className = "task-label";
    label.textContent = task.text;
    label.dataset.action = "edit";
    label.title = "Double-click to edit this task";

    item.append(label);
  }

  const deleteButton = document.createElement("button");
  deleteButton.type = "button";
  deleteButton.className = "delete-button";
  deleteButton.textContent = "Delete";
  deleteButton.dataset.action = "delete";
  deleteButton.setAttribute("aria-label", `Delete task: ${task.text}`);

  item.append(deleteButton);

  return item;
}

// Render the complete task list
function render() {
  elements.list.replaceChildren();

  const visibleTasks = getVisibleTasks();

  visibleTasks.forEach((task) => {
    elements.list.append(createTaskElement(task));
  });

  const remaining = tasks.filter((task) => !task.done).length;
  const completed = tasks.length - remaining;

  const percentage = tasks.length
    ? Math.round((completed / tasks.length) * 100)
    : 0;

  elements.count.textContent =
    `${remaining} ${remaining === 1 ? "task" : "tasks"} left`;

  elements.percent.textContent = `${percentage}%`;
  elements.fill.style.width = `${percentage}%`;

  elements.progressBar.setAttribute(
    "aria-valuenow",
    String(percentage)
  );

  elements.clear.disabled = completed === 0;

  // Update filter buttons
  document.querySelectorAll(".filter-button").forEach((button) => {
    const isActive = button.dataset.filter === currentFilter;

    button.classList.toggle("is-active", isActive);
    button.setAttribute("aria-pressed", String(isActive));
  });

  // Empty-state messages
  elements.empty.hidden = visibleTasks.length !== 0;

  if (currentFilter === "active" && tasks.length > 0) {
    elements.empty.querySelector(".empty-title").textContent =
      "All caught up!";

    elements.empty.querySelector(".empty-copy").textContent =
      "You have no active tasks. Enjoy the breathing room.";
  } else if (currentFilter === "done") {
    elements.empty.querySelector(".empty-title").textContent =
      "No completed tasks";

    elements.empty.querySelector(".empty-copy").textContent =
      "Completed tasks will appear here.";
  } else {
    elements.empty.querySelector(".empty-title").textContent =
      "Nothing here yet";

    elements.empty.querySelector(".empty-copy").textContent =
      "Add a task above and make your day productive.";
  }

  // Focus editing field
  const editField = elements.list.querySelector(".edit-input");

  if (editField) {
    editField.focus();
    editField.setSelectionRange(
      editField.value.length,
      editField.value.length
    );
  }
}

// Add a new task
function addTask(text) {
  const task = {
    id: Date.now() + Math.floor(Math.random() * 1000),
    text: text,
    done: false
  };

  tasks.push(task);

  saveTasks();

  currentFilter = "all";
  writeStorage(FILTER_KEY, currentFilter);

  render();
}

// Finish editing a task
function finishEdit(field, shouldSave) {
  if (editingId === null) return;

  const id = editingId;
  const updatedText = field.value.trim();

  editingId = null;

  if (shouldSave && updatedText) {
    tasks = tasks.map((task) =>
      task.id === id
        ? { ...task, text: updatedText }
        : task
    );

    saveTasks();
  }

  render();
}

// Apply light or dark theme
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;

  const isDark = theme === "dark";

  elements.themeIcon.textContent = isDark ? "☀" : "☾";

  elements.theme.setAttribute(
    "aria-label",
    `Switch to ${isDark ? "light" : "dark"} theme`
  );

  document.querySelector('meta[name="theme-color"]').content =
    isDark ? "#151827" : "#f5f6fb";
}

// Initialize theme
function initialiseTheme() {
  const savedTheme = readStorage(THEME_KEY, null);

  const preferredTheme = window.matchMedia &&
    window.matchMedia("(prefers-color-scheme: dark)").matches
      ? "dark"
      : "light";

  const theme = ["light", "dark"].includes(savedTheme)
    ? savedTheme
    : preferredTheme;

  applyTheme(theme);
}

// Display current date
elements.date.textContent = new Date().toLocaleDateString(
  undefined,
  {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }
);

// Add task using form submission
elements.form.addEventListener("submit", (event) => {
  event.preventDefault();

  const taskText = elements.input.value.trim();

  if (!taskText) {
    elements.error.hidden = false;
    elements.input.focus();
    return;
  }

  elements.error.hidden = true;

  addTask(taskText);

  elements.input.value = "";
  elements.input.focus();
});

// Hide validation error while typing
elements.input.addEventListener("input", () => {
  elements.error.hidden = true;
});

// Complete or uncomplete tasks
elements.list.addEventListener("change", (event) => {
  const checkbox = event.target.closest(
    '[data-action="toggle"]'
  );

  if (!checkbox) return;

  const item = checkbox.closest(".task-item");
  const id = item.dataset.id;

  tasks = tasks.map((task) =>
    String(task.id) === id
      ? { ...task, done: checkbox.checked }
      : task
  );

  saveTasks();
  render();
});

// Delete tasks
elements.list.addEventListener("click", (event) => {
  const actionElement = event.target.closest("[data-action]");

  if (!actionElement) return;

  const item = actionElement.closest(".task-item");

  if (!item) return;

  const id = item.dataset.id;

  if (actionElement.dataset.action === "delete") {
    tasks = tasks.filter(
      (task) => String(task.id) !== id
    );

    if (String(editingId) === id) {
      editingId = null;
    }

    saveTasks();
    render();
  }
});

// Double-click task text to edit
elements.list.addEventListener("dblclick", (event) => {
  const label = event.target.closest(
    '[data-action="edit"]'
  );

  if (!label) return;

  editingId = label.closest(".task-item").dataset.id;

  const matchingTask = tasks.find(
    (task) => String(task.id) === editingId
  );

  if (matchingTask) {
    editingId = matchingTask.id;
  }

  render();
});

// Save edit using Enter or cancel using Escape
elements.list.addEventListener("keydown", (event) => {
  if (event.target.dataset.action !== "edit-field") {
    return;
  }

  if (event.key === "Enter") {
    event.preventDefault();
    finishEdit(event.target, true);
  }

  if (event.key === "Escape") {
    finishEdit(event.target, false);
  }
});

// Save edit when leaving the edit field
elements.list.addEventListener("focusout", (event) => {
  if (event.target.dataset.action === "edit-field") {
    finishEdit(event.target, true);
  }
});

// Filter tasks
document.querySelector(".filters").addEventListener(
  "click",
  (event) => {
    const button = event.target.closest(
      "button[data-filter]"
    );

    if (!button) return;

    currentFilter = button.dataset.filter;

    writeStorage(FILTER_KEY, currentFilter);

    render();
  }
);

// Clear all completed tasks
elements.clear.addEventListener("click", () => {
  tasks = tasks.filter((task) => !task.done);

  saveTasks();
  render();
});

// Switch theme
elements.theme.addEventListener("click", () => {
  const nextTheme =
    document.documentElement.dataset.theme === "dark"
      ? "light"
      : "dark";

  applyTheme(nextTheme);

  writeStorage(THEME_KEY, nextTheme);
});

// Sync changes from another browser tab
window.addEventListener("storage", (event) => {
  if (event.key === STORAGE_KEY) {
    tasks = loadTasks();
    render();
  } else if (event.key === THEME_KEY) {
    const nextTheme = readStorage(THEME_KEY, "light");
    applyTheme(nextTheme);
  }
});

// Start application
initialiseTheme();
render();
