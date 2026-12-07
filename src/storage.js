import { Project } from "./project.js";
import { Todo } from "./todo.js";

import {
    getProjects,
    addProject
} from "./projectManager.js";

// Save projects to localStorage
export function saveProjects() {
    const projects = getProjects();

    localStorage.setItem("projects", JSON.stringify(projects));
}

// Load projects from localStorage
export function loadProjects() {
    const savedProjects = localStorage.getItem("projects");

    if (!savedProjects) return;

    const projects = JSON.parse(savedProjects);

    projects.forEach(savedProject => {
        const project = new Project(savedProject.title);

        project.projectID = savedProject.projectID;

        savedProject.todos.forEach(savedTodo => {
            const todo = new Todo(
                savedTodo.title,
                savedTodo.description,
                savedTodo.dueDate,
                savedTodo.priority,
                savedTodo.status,
                savedTodo.notes
            );

            todo.todoID = savedTodo.todoID;

            project.addTodo(todo);
        });

        addProject(project);
    });
}