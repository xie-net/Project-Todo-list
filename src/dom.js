import { Project } from "./project.js";
import { Todo } from "./todo.js";
import { saveProjects } from "./storage.js";

import {
    addProject,
    removeProject,
    getProjects,
    setActiveProject,
    getActiveProject
} from "./projectManager.js";

let currentView = "overview";
let editingProject = null;
let editingTodo = null;

// HTML elements
const projectList = document.querySelector("#project-list");

const projectDialog = document.querySelector("#project-dialog");
const projectForm = document.querySelector("#project-form");

const taskDialog = document.querySelector("#task-dialog");
const taskForm = document.querySelector("#task-form");

const views = {
    overview: document.querySelector("#overview-view"),
    allTasks: document.querySelector("#all-tasks-view"),
    projects: document.querySelector("#projects-view"),
    project: document.querySelector("#project-view")
};

// Switch between views
function switchView(view) {
    currentView = view;

    Object.values(views).forEach(section => {
        section.hidden = true;
    });

    views[view].hidden = false;

    refreshUI();
}

// Open an individual project
function openProject(project) {
    setActiveProject(project.projectID);
    switchView("project");
}

// Render sidebar projects
function renderProjects() {
    projectList.replaceChildren();

    getProjects().forEach(project => {
        const button = document.createElement("button");

        button.textContent = project.title;
        button.classList.add("project-btn");

        button.addEventListener("click", () => {
            openProject(project);
        });

        projectList.appendChild(button);
    });
}

// Retrieve tasks from every project
function getAllTasks() {
    return getProjects().flatMap(project => project.getTodos());
}

// Render dashboard statistics
function renderStatistics() {
    const tasks = getAllTasks();

    document.querySelector("#total-tasks").textContent =
        tasks.length;

    document.querySelector("#in-progress-tasks").textContent =
        tasks.filter(todo => todo.status === "in-progress").length;

    document.querySelector("#completed-tasks").textContent =
        tasks.filter(todo => todo.status === "completed").length;
}

// Render project cards
function renderProjectCards(container) {
    container.replaceChildren();

    getProjects().forEach(project => {
        const tasks = project.getTodos();

        const completed = tasks.filter(todo =>
            todo.status === "completed"
        ).length;

        const card = document.createElement("div");
        card.classList.add("project-card");

        const title = document.createElement("h3");
        title.textContent = project.title;

        const count = document.createElement("p");
        count.textContent = `${tasks.length} tasks`;

        const progress = document.createElement("progress");
        progress.max = tasks.length || 1;
        progress.value = completed;

        const progressText = document.createElement("p");
        progressText.textContent =
            `${completed} of ${tasks.length} completed`;

        card.append(title, count, progress, progressText);

        card.addEventListener("click", () => {
            openProject(project);
        });

        container.appendChild(card);
    });
}

// Find the project that owns a task
function findTaskProject(todo) {
    return getProjects().find(project =>
        project.getTodos().some(task =>
            task.todoID === todo.todoID
        )
    );
}

// Render tasks
function renderTasks(container, tasks) {
    container.replaceChildren();

    if (tasks.length === 0) {
        const message = document.createElement("p");
        message.textContent = "No tasks to display.";
        message.classList.add("empty-message");

        container.appendChild(message);
        return;
    }

    tasks.forEach(todo => {
        const row = document.createElement("div");
        row.classList.add("task-row");

        const checkbox = document.createElement("input");
        checkbox.type = "checkbox";
        checkbox.checked = todo.status === "completed";

        checkbox.addEventListener("change", () => {
            todo.updateStatus(
                checkbox.checked ? "completed" : "pending"
            );

            refreshUI();
        });

        const title = document.createElement("span");
        title.textContent = todo.title;
        title.classList.add("task-title");

        if (todo.status === "completed") {
            title.classList.add("completed");
        }

        const date = document.createElement("span");
        date.textContent = todo.dueDate;
        date.classList.add("task-date");

        const priority = document.createElement("span");
        priority.textContent = todo.priority;
        priority.classList.add("priority", todo.priority);

        const editBtn = document.createElement("button");
        editBtn.textContent = "Edit";

        editBtn.addEventListener("click", () => {
            openTaskDialog(todo);
        });

        const deleteBtn = document.createElement("button");
        deleteBtn.textContent = "Delete";

        deleteBtn.addEventListener("click", () => {
            const project = findTaskProject(todo);

            if (project) {
                project.removeTodo(todo.todoID);
                refreshUI();
            }
        });

        row.append(
            checkbox,
            title,
            date,
            priority,
            editBtn,
            deleteBtn
        );

        container.appendChild(row);
    });
}

// Render the overview
function renderOverview() {
    renderStatistics();

    renderProjectCards(
        document.querySelector("#overview-projects")
    );

    const upcoming = getAllTasks()
        .filter(todo => todo.status !== "completed")
        .sort((a, b) =>
            a.dueDate.localeCompare(b.dueDate)
        )
        .slice(0, 5);

    renderTasks(
        document.querySelector("#upcoming-tasks"),
        upcoming
    );
}

// Render the active project
function renderActiveProject() {
    const project = getActiveProject();

    const title = document.querySelector("#project-title");
    const actions = document.querySelector(".project-actions");
    const tasks = document.querySelector("#project-tasks");

    actions.hidden = !project;

    if (!project) {
        title.textContent = "No Project Selected";
        renderTasks(tasks, []);
        return;
    }

    title.textContent = project.title;
    renderTasks(tasks, project.getTodos());
}

// Refresh the interface
function refreshUI() {
    saveProjects();
    renderProjects();

    switch (currentView) {
        case "overview":
            renderOverview();
            break;

        case "allTasks":
            renderTasks(
                document.querySelector("#all-tasks-list"),
                getAllTasks()
            );
            break;

        case "projects":
            renderProjectCards(
                document.querySelector("#projects-grid")
            );
            break;

        case "project":
            renderActiveProject();
            break;
    }
}

// Open project dialog
function openProjectDialog(project = null) {
    editingProject = project;

    projectForm.reset();

    document.querySelector("#project-dialog-title").textContent =
        project ? "Rename Project" : "New Project";

    if (project) {
        document.querySelector("#project-name").value =
            project.title;
    }

    projectDialog.showModal();
}

// Save a new or renamed project
projectForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.querySelector("#project-name")
        .value.trim();

    if (!title) return;

    if (editingProject) {
        editingProject.renameProject(title);
    } else {
        const project = new Project(title);

        addProject(project);
        setActiveProject(project.projectID);

        currentView = "project";
    }

    projectDialog.close();
    switchView(currentView);
});

// Open task dialog
function openTaskDialog(todo = null) {
    editingTodo = todo;

    taskForm.reset();

    document.querySelector("#task-dialog-title").textContent =
        todo ? "Edit Task" : "New Task";

    if (todo) {
        document.querySelector("#task-title").value =
            todo.title;

        document.querySelector("#task-description").value =
            todo.description;

        document.querySelector("#task-date").value =
            todo.dueDate;

        document.querySelector("#task-priority").value =
            todo.priority;

        document.querySelector("#task-status").value =
            todo.status;

        document.querySelector("#task-notes").value =
            todo.notes;
    }

    taskDialog.showModal();
}

// Save a new or edited task
taskForm.addEventListener("submit", event => {
    event.preventDefault();

    const title = document.querySelector("#task-title")
        .value.trim();

    const description =
        document.querySelector("#task-description").value;

    const dueDate =
        document.querySelector("#task-date").value;

    const priority =
        document.querySelector("#task-priority").value;

    const status =
        document.querySelector("#task-status").value;

    const notes =
        document.querySelector("#task-notes").value;

    if (!title) return;

    if (editingTodo) {
        editingTodo.editDetails(
            title,
            description,
            dueDate,
            priority,
            notes
        );

        editingTodo.updateStatus(status);
    } else {
        const project = getActiveProject();

        if (!project) return;

        const todo = new Todo(
            title,
            description,
            dueDate,
            priority,
            status,
            notes
        );

        project.addTodo(todo);
    }

    taskDialog.close();
    refreshUI();
});

// Static button event listeners
function setupEventListeners() {
    document.querySelector("#overview-btn")
        .addEventListener("click", () => {
            switchView("overview");
        });

    document.querySelector("#all-tasks-btn")
        .addEventListener("click", () => {
            switchView("allTasks");
        });

    document.querySelector("#projects-btn")
        .addEventListener("click", () => {
            switchView("projects");
        });

    document.querySelector("#add-project-btn")
        .addEventListener("click", () => {
            openProjectDialog();
        });

    document.querySelector("#new-project-btn")
        .addEventListener("click", () => {
            openProjectDialog();
        });

    document.querySelector("#rename-project-btn")
        .addEventListener("click", () => {
            openProjectDialog(getActiveProject());
        });

    document.querySelector("#delete-project-btn")
        .addEventListener("click", () => {
            const project = getActiveProject();

            if (project && confirm("Delete this project?")) {
                removeProject(project.projectID);
                refreshUI();
            }
        });

    document.querySelector("#add-task-btn")
        .addEventListener("click", () => {
            openTaskDialog();
        });

    document.querySelector("#cancel-project-btn")
        .addEventListener("click", () => {
            projectDialog.close();
        });

    document.querySelector("#cancel-task-btn")
        .addEventListener("click", () => {
            taskDialog.close();
        });
}

// Initialize the application
export function initializeDOM() {
    setupEventListeners();
    switchView("overview");
}