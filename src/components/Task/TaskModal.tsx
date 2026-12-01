import { useEffect, useState } from "react";
import type { Task } from "../../services/Models";

interface TaskModalProps {
    task: Task | null;
    onSave: (
        task: Task | null,
        title: string,
        description: string,
        dueDate: Date | null,
        priority: string
    ) => void;
    onClose: () => void;
}

export default function TaskModal({
    task,
    onSave,
    onClose,
}: TaskModalProps) {
    const [title, setTitle] = useState("");
    const [description, setDescription] = useState("");
    const [dueDate, setDueDate] = useState("");
    const [priority, setPriority] = useState("normal");

    useEffect(() => {
        if (task) {
            setTitle(task.title);
            setDescription(task.description ?? "");

            if (task.dueDate) {
                const date = task.dueDate
                    .toISOString()
                    .split("T")[0];

                setDueDate(date);
            } else {
                setDueDate("");
            }

            setPriority(task.priority);
        } else {
            setTitle("");
            setDescription("");
            setDueDate("");
            setPriority("normal");
        }
    }, [task]);

    const handleSubmit = () => {
        if (!title.trim()) return;

        const date = dueDate
            ? new Date(`${dueDate}T00:00:00`)
            : null;

        onSave(
            task,
            title.trim(),
            description.trim(),
            date,
            priority
        );
    };

    return (
        <div className="modal-overlay">
            <div className="task-modal">
                <h2>
                    {task ? "Editar tarea" : "Nueva tarea"}
                </h2>

                <input
                    type="text"
                    placeholder="Título"
                    value={title}
                    onChange={(e) =>
                        setTitle(e.target.value)
                    }
                />

                <textarea
                    placeholder="Descripción"
                    value={description}
                    onChange={(e) =>
                        setDescription(e.target.value)
                    }
                />

                <label>Fecha límite</label>

                <input
                    type="date"
                    value={dueDate}
                    onChange={(e) =>
                        setDueDate(e.target.value)
                    }
                />

                <label>Prioridad</label>

                <select
                    value={priority}
                    onChange={(e) =>
                        setPriority(e.target.value)
                    }
                >
                    <option value="no_matter">
                        Hacer si no hay nada más
                    </option>

                    <option value="as_soon_as_possible">
                        Hacer cuanto antes
                    </option>

                    <option value="low">
                        Bajo
                    </option>

                    <option value="medium">
                        Medio
                    </option>

                    <option value="high">
                        Alto
                    </option>
                </select>

                <div className="modal-buttons">
                    <button onClick={onClose}>
                        Cancelar
                    </button>

                    <button onClick={handleSubmit}>
                        Guardar
                    </button>
                </div>
            </div>
        </div>
    );
}