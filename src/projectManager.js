import { Project } from "./project.js";

const projects = [];
let activeProject;

export function addProject(project) {
    // Logic
    projects.push(project);
}

export function removeProject(projectID) {
    projects.forEach((project, index) => {
        if (project.projectID === projectID) {
            projects.splice(index, 1);
        }
    });
}

export function getProjects() {
    return [...projects];
}

export function setActiveProject(projectID) {
    activeProject = projects.find(project => project.projectID === projectID);
}

export function getActiveProject() {
    return activeProject;
}

const inbox = new Project("Inbox");
addProject(inbox);
setActiveProject(inbox.projectID);