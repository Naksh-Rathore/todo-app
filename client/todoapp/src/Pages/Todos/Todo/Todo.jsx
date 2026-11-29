import styles from "./Todo.module.css";

import axios from "axios";
import { useState } from "react";

export default function Todo({ id, text, priority = 1, isDone = false }) {
    const [isDoneState, setIsDoneState] = useState(isDone);
    const [isRemoving, setIsRemoving] = useState(false);
    const [isVisible, setIsVisible] = useState(true);

    const [canCyclePriority, setCanCyclePriority] = useState(true);
    const [priorityState, setPriorityState] = useState(priority);

    const [canToggleIsDone, setCanToggleIsDone] = useState(true);

    const cyclePriority = async () => {
        if (!canCyclePriority) return;

        const previous = priorityState;
        const next = (previous % priorityColours.length) + 1;

        setPriorityState(next);
        setCanCyclePriority(false);

        try {
            await axios.patch(`http://localhost:8000/api/todos/todos/${id}/`, {
                priority: next,
            });
        } 
        
        catch (error) {
            setPriorityState(previous);

            if (error.response) {
                console.error("Server responded with error:", error.response.status, error.response.data);
            } 
            
            else {
                console.error("Request failed:", error.message);
            }
        } 
        
        finally {
            setCanCyclePriority(true);
        }
    };

    const priorityColours = [
        "#00cccc80", // 1: Low
        "#ffa60099", // 2: Medium
        "#cc0000a6", // 3: High
    ];

    const deleteTodo = async (e) => {
        e.stopPropagation(); // So it doesn't also cycle the priority

        try {
            const response = await axios.delete("http://localhost:8000/api/todos/todos/" + String(id) + "/");
            setIsRemoving(true);
        }

        catch (error) {
            if (error.response) {
                console.error('Server responded with error:', error.response.status);
            }
        }
    };

    const updateIsDoneState = async e => {
        if (!canToggleIsDone)
            return;

        const next = e.target.checked;
        const previous = !next;

        setIsDoneState(next);
        setCanToggleIsDone(false);

        try {
            await axios.patch(`http://localhost:8000/api/todos/todos/${id}/`, {
                is_done: next,
            });
        }

        catch (error) {
            setIsDoneState(previous);

            if (error.response) {
                console.error("Server responded with error:", error.response.status, error.response.data);
            } 
            
            else {
                console.error("Request failed:", error.message);
            }
        }

        finally {
            setCanToggleIsDone(true);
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
        <div className={`${styles.container} ${isRemoving ? styles.removing : ""}`} style={{ background: priorityColours[priorityState - 1] }} onClick={cyclePriority} onAnimationEnd={handleAnimationEnd}>
            <button className={styles.deleteBtn} onClick={deleteTodo}>🗑️</button>
            <input type="checkbox" name="isDone" checked={isDoneState} onChange={updateIsDoneState} onClick={e => e.stopPropagation()}/>
            {text}
        </div>
    );
}