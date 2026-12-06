export class Todo {
    constructor(title, description, dueDate, priority, status, notes) {
        // Define properties
        this.todoID = crypto.randomUUID();
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.notes = notes;
        this.status = status;
    }

    // Define methods
    editDetails(title, description, dueDate, priority, notes) {
        this.title = title;
        this.description = description;
        this.dueDate = dueDate;
        this.priority = priority;
        this.notes = notes;
    }

    updateStatus(status) {
        this.status = status;
    }
}