import styles from "./ProjectCard.module.css";

import Todo from "../Todo/Todo.jsx";

import axios from "axios";
import { useState } from "react";

export default function ProjectCard({ id, name, dateCreated, todos }) {
    const [todoList, setTodoList] = useState(todos);
    const [isRemoving, setIsRemoving] = useState(false);
    const [isVisible, setIsVisible] = useState(true);
    const [isAddingTodo, setIsAddingTodo] = useState(false);
    const [newTodoName, setNewTodoName] = useState("");
    const [newTodoPriority, setNewTodoPriority] = useState(1);
    const [isSubmittingTodo, setIsSubmittingTodo] = useState(false);
    const [todoError, setTodoError] = useState("");

    const deleteProject = async () => {
        if (isRemoving) { // Prevents spamming delete while the request is being sent to the server
            return;
        }

        try {
            const response = await axios.delete("http://localhost:8000/api/todos/projects/" + String(id) + "/");
            setIsRemoving(true);
        }

        catch (error) {
            if (error.response) {
                console.error('Server responded with error:', error.response.status);
            }
        }
    };

    const handleAnimationEnd = (e) => {
        if (isRemoving && e.target === e.currentTarget) {
            setIsVisible(false);
        }
    };

    const cancelAddingTodo = () => {
        setNewTodoName("");
        setNewTodoPriority(1);
        setTodoError("");
        setIsAddingTodo(false);
    };

    const addTodo = async (event) => {
        event.preventDefault();

        const todoName = newTodoName.trim();
        if (!todoName) {
            setTodoError("Enter a todo name");
            return;
        }

        setIsSubmittingTodo(true);
        setTodoError("");

        try {
            const { data: todo } = await axios.post("http://localhost:8000/api/todos/todos/", {
                name: todoName,
                priority: Number(newTodoPriority),
                is_done: false,
                project: id,
            });
            setTodoList(currentTodos => [...currentTodos, todo]);
            cancelAddingTodo();
        } catch (error) {
            setTodoError(error.response?.data?.detail || "Could not create todo");
        } finally {
            setIsSubmittingTodo(false);
        }
    };

    if (!isVisible) {
        return null;
    }

    return (
        <article className={`${styles.card} ${isRemoving ? styles.removing : ""}`} onAnimationEnd={handleAnimationEnd}>
            <div className={styles.scrollArea}>
                {todoList.map(todo => (
                    <Todo key={todo.id} id={todo.id} text={todo.name} priority={todo.priority} isDone={todo.is_done} />
                ))}
            </div>

            {isAddingTodo && (
                <div className={styles.modalBackdrop} onMouseDown={(event) => {
                    if (event.target === event.currentTarget) {
                        cancelAddingTodo();
                    }
                }}>
                    <form className={styles.todoModal} onSubmit={addTodo} role="dialog" aria-modal="true" aria-labelledby={`add-todo-title-${id}`}>
                        <h2 className={styles.modalTitle} id={`add-todo-title-${id}`}>Add a todo</h2>
                        <input
                            className={styles.todoNameInput}
                            type="text"
                            value={newTodoName}
                            onChange={(event) => setNewTodoName(event.target.value)}
                            placeholder="Todo name"
                            maxLength={30}
                            autoFocus
                        />
                        <label className={styles.priorityField}>
                            Priority
                            <select
                                className={styles.prioritySelect}
                                value={newTodoPriority}
                                onChange={(event) => setNewTodoPriority(event.target.value)}
                            >
                                <option value={1}>Low</option>
                                <option value={2}>Medium</option>
                                <option value={3}>High</option>
                            </select>
                        </label>
                        {todoError && <span className={styles.todoError}>{todoError}</span>}
                        <div className={styles.modalActions}>
                            <button className={styles.cancelTodoBtn} type="button" onClick={cancelAddingTodo}>Cancel</button>
                            <button className={styles.addTodoBtn} type="submit" disabled={isSubmittingTodo}>
                                {isSubmittingTodo ? "Adding..." : "Add Todo"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className={styles.titleSection}>
                <div className={styles.titleText}>
                    <h3 className={styles.name}>{name}</h3>
                    <p className={styles.date}>{dateCreated}</p>
                </div>

                <button className={styles.addTodoBtn} type="button" onClick={() => setIsAddingTodo(true)} aria-label={`Add todo to ${name}`}>+</button>
                <button className={styles.deleteBtn} onClick={deleteProject}>🗑️</button>
            </div>
        </article>
    );
}