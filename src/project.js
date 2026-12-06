export class Project {
    constructor(title, todos = []) {
        this.projectID = crypto.randomUUID();
        this.title = title;
        this.todos = todos;
    }

    addTodo(todo) {
        this.todos.push(todo);
    }

    removeTodo(todoID) {
        this.todos.forEach((todo, index) => {
            if (todo.todoID === todoID) {
                this.todos.splice(index, 1);
            }
        });
    }

    getTodos() {
        return this.todos;
    }

    renameProject(title) {
        this.title = title;
    }
}