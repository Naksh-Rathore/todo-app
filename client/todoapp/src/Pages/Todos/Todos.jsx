// To Do: Make a card component for each project
// When that is done, work on the todos in each project
// To represent the priority, have a colour around the checkbox on each todo

import styles from "./Todos.module.css"

import Header from "../../Header/Header.jsx";

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { useAuthProvider } from "../../AuthProvider.jsx";

import ProjectCard from "./ProjectCard/ProjectCard.jsx";

export default function Todos() {
    const [username, setUsername] = useState("");
    const { isAuthenticated, isLoading, logout } = useAuthProvider();

    const [todoData, setTodoData] = useState([]);
    const [isCreatingProject, setIsCreatingProject] = useState(false);
    const [newProjectName, setNewProjectName] = useState("");
    const [isSubmittingProject, setIsSubmittingProject] = useState(false);
    const [projectError, setProjectError] = useState("");

    const navigate = useNavigate();

    useEffect(() => {
        if (isLoading || !isAuthenticated) return;

        const fetchUsername = async () => {
            const { data } = await axios.get("http://localhost:8000/api/accounts/user/");
            setUsername(data.username);
        };

        const fetchTodos = async () => {
            const { data: todos } = await axios.get("http://localhost:8000/api/todos/projects/");
            setTodoData(todos);
        };

        fetchUsername();
        fetchTodos();
    }, [isLoading, isAuthenticated]);

    useEffect(() => {
        if (!isAuthenticated && !isLoading) {
            navigate("/login");
        }
    }, [isLoading, isAuthenticated, navigate]); // isLoading is in the dependency array since the first time we render is it almost always true

    const signOut = async () => {
        await logout();
        navigate("/");
    };

    const createProject = async (event) => {
        event.preventDefault();

        const name = newProjectName.trim();
        if (!name) {
            setProjectError("Enter a project name");
            return;
        }

        setIsSubmittingProject(true);
        setProjectError("");

        try {
            const { data: project } = await axios.post("http://localhost:8000/api/todos/projects/", { name });
            setTodoData(currentProjects => [...currentProjects, project]);
            setNewProjectName("");
            setIsCreatingProject(false);
        } catch (error) {
            setProjectError(error.response?.data?.name?.[0] || "Could not create project");
        } finally {
            setIsSubmittingProject(false);
        }
    };

    const cancelCreatingProject = () => {
        setNewProjectName("");
        setProjectError("");
        setIsCreatingProject(false);
    };

    return (
        <div className={styles.container}>
            <div className={styles.headerContainer}>
                <Header className={styles.header}>
                    <button className={styles.newProjectBtn} onClick={() => setIsCreatingProject(true)}>New Project</button>

                    <h2 className={styles.welcomeText}>Welcome {username}</h2>
                    <button className={styles.signOutBtn} onClick={signOut}>Sign Out</button>
                </Header>
            </div>

            {isCreatingProject && (
                <div className={styles.modalBackdrop} onMouseDown={(event) => {
                    if (event.target === event.currentTarget) {
                        cancelCreatingProject();
                    }
                }}>
                    <form className={styles.projectModal} onSubmit={createProject}>
                        <h2 className={styles.modalTitle}>Create a new project</h2>
                        <input
                            className={styles.projectNameInput}
                            type="text"
                            value={newProjectName}
                            onChange={(event) => setNewProjectName(event.target.value)}
                            placeholder="Project name"
                            maxLength={50}
                            autoFocus
                        />
                        {projectError && <span className={styles.projectError}>{projectError}</span>}
                        <div className={styles.modalActions}>
                            <button className={styles.cancelProjectBtn} type="button" onClick={cancelCreatingProject}>Cancel</button>
                            <button className={styles.createProjectBtn} type="submit" disabled={isSubmittingProject}>
                                {isSubmittingProject ? "Adding..." : "Create"}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            <div className={styles.projectGrid}>
                {todoData.map(project => (
                    <ProjectCard key={project.id} id={project.id} name={project.name} dateCreated={new Date(project.date_created).toLocaleDateString("en-CA")} todos={project.todos} />
                ))}
            </div>
        </div>
    );
}