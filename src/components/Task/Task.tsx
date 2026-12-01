import { useEffect, useState } from "react";
import {
    getTasks,
    createTask,
    updateTask,
    deleteTask,
} from "../../services/Databases/Task";
import type { Task } from "../../services/Models";
import TaskModal from "./TaskModal";
import "./Task.css";


export default function Task() {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [showModal, setShowModal] = useState(false);
    const [taskToEdit, setTaskToEdit] = useState<Task | null>(null);
    const [sortOption, setSortOption] = useState("default");


    


    const loadTasks = async () => {
        const data = await getTasks();
        setTasks(data);
    };

    useEffect(() => {
        loadTasks();
    }, []);

    
    const getSortedTasks = () => {
        const sortedTasks = [...tasks];

        switch (sortOption) {
            case "priority":
                const priorityOrder: Record<string, number> = {
                    "Hacer cuanto antes": 1,
                    "Alto": 2,
                    "Medio": 3,
                    "Bajo": 4,
                    "Hacer si no hay nada más": 5,
                };

                return sortedTasks.sort(
                    (a, b) =>
                        (priorityOrder[a.priority] ?? 99) -
                        (priorityOrder[b.priority] ?? 99)
                );

            case "dueDate":
                return sortedTasks.sort((a, b) => {
                    if (!a.dueDate) return 1;
                    if (!b.dueDate) return -1;

                    return a.dueDate.getTime() - b.dueDate.getTime();
                });

            case "title":
                return sortedTasks.sort((a, b) =>
                    a.title.localeCompare(b.title)
                );

            case "completed":
                return sortedTasks.sort(
                    (a, b) => Number(b.completed) - Number(a.completed)
                );

            case "pending":
                return sortedTasks.sort(
                    (a, b) => Number(a.completed) - Number(b.completed)
                );

            default:
                return sortedTasks;
        }
    };


    const handleSave = async (
        task: Task | null,
        title: string,
        description: string,
        dueDate: Date | null,
        priority: string
    ) => {
        if (task) {
            // EDITAR
            await updateTask({
                ...task,
                title,
                description,
                dueDate,
                priority,
            });
        } else {
            // CREAR
            await createTask({
                title,
                description,
                dueDate,
                completed: false,
                priority,
            });
        }

        await loadTasks();
        closeModal();
    };




    const handleToggle = async (task: Task) => {
        await updateTask({
            ...task,
            completed: !task.completed,
        });

        await loadTasks();
    };
    const handleDelete = async (id: number) => {
        await deleteTask(id);
        await loadTasks();
    };

    const handleEdit = (task: Task) => {
        setTaskToEdit(task);
        setShowModal(true);
    };

    const closeModal = () => {
        setShowModal(false);
        setTaskToEdit(null);
    };

    return (
        <div className="task-page">
            <div className="task-header">
                <h1>Tareas</h1>

                <div className="task-controls">
                    <label htmlFor="sort-tasks">Ordenar por:</label>

                    <select
                        id="sort-tasks"
                        value={sortOption}
                        onChange={(event) => setSortOption(event.target.value)}
                    >
                        <option value="default">Orden original</option>
                        <option value="priority">Prioridad</option>
                        <option value="dueDate">Fecha límite</option>
                        <option value="title">Nombre</option>
                        <option value="pending">Pendientes primero</option>
                        <option value="completed">Completadas primero</option>
                    </select>
                </div>

                <button
                    className="create-task-button"
                    onClick={() => {
                        setTaskToEdit(null);
                        setShowModal(true);
                    }}
                >
                    + Crear tarea
                </button>
            </div>

            <div className="task-list">
                {tasks.length === 0 ? (
                    <div className="empty-tasks">
                        <p>No tienes tareas</p>
                    </div>
                ) : (
                    getSortedTasks().map((task) => (
                        <div
                            key={task.id}
                            className={`task-card ${
                                task.completed ? "completed" : ""
                            }`}
                            onClick={() => handleEdit(task)}
                        >
                            <div
                                className="task-check-container"
                                onClick={(event) => event.stopPropagation()}
                            >
                                <input
                                    type="checkbox"
                                    checked={task.completed}
                                    onChange={() => handleToggle(task)}
                                />
                            </div>

                            <div className="task-info">
                                <h3>{task.title}</h3>

                                {task.description && (
                                    <p>{task.description}</p>
                                )}

                                {task.dueDate && (
                                    <span className="task-date">
                                        Fecha límite:{" "}
                                        {task.dueDate.toLocaleDateString()}
                                    </span>
                                )}
                            </div>

                            <button
                                className="delete-task-button"
                                onClick={(event) => {
                                    event.stopPropagation();
                                    handleDelete(task.id);
                                }}
                            >
                                🗑
                            </button>
                        </div>
                    ))
                )}
            </div>

            {showModal && (
                <TaskModal
                    task={taskToEdit}
                    onSave={handleSave}
                    onClose={closeModal}
                />
            )}
        </div>
    );
}