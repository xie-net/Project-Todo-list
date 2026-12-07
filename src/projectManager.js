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

    if (activeProject?.projectID === projectID) {
        activeProject = null;
    };
}

export function getProjects() {
    return [...projects];
}

export function setActiveProject(projectID) {
    const foundProject = projects.find(project => project.projectID === projectID);

    if (foundProject) {
        activeProject = foundProject;
    }
}


export function getActiveProject() {
    return activeProject;
}

const inbox = new Project("Inbox");
addProject(inbox);
setActiveProject(inbox.projectID);