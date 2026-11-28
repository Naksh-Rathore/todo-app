import styles from "./ProjectCard.module.css";

import Todo from "../Todo/Todo.jsx";

import axios from "axios";
import { useState } from "react";

export default function ProjectCard({ id, name, dateCreated, todos }) {
    const [isRemoving, setIsRemoving] = useState(false);
    const [isVisible, setIsVisible] = useState(true);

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

    if (!isVisible) {
        return null;
    }

    return (
        <article className={`${styles.card} ${isRemoving ? styles.removing : ""}`} onAnimationEnd={handleAnimationEnd}>
            <div className={styles.scrollArea}>
                {todos.map(todo => (
                    <Todo key={todo.id} id={todo.id} text={todo.name} priority={todo.priority} isDone={todo.is_done} />
                ))}
            </div>

            <div className={styles.titleSection}>
                <div className={styles.titleText}>
                    <h3 className={styles.name}>{name}</h3>
                    <p className={styles.date}>{dateCreated}</p>
                </div>

                <button className={styles.deleteBtn} onClick={deleteProject}>🗑️</button>
            </div>
        </article>
    );
}