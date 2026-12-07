import "./style.css";
import { initializeDOM } from "./dom.js";
import { loadProjects } from "./storage.js";

loadProjects();
initializeDOM();