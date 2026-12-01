import type { Task } from "../Models";
import { db } from "./Database";

export async function createTask(
  task: Omit<Task, "id">
): Promise<number> {
  const result = await db.execute(
    `
    INSERT INTO task (
      title,
      description,
      dueDate,
      completed,
      priority
    )
    VALUES (?, ?, ?, ?, ?)
    `,
    [
      task.title,
      task.description,
      task.dueDate ? task.dueDate.toISOString() : null,
      task.completed ? 1 : 0,
      task.priority,
    ]
  );

  return result.lastInsertId as number;
}

export async function getTasks(): Promise<Task[]> {
  const result = await db.select<any[]>(
    "SELECT * FROM task"
  );

  return result.map((row) => ({
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    dueDate: row.dueDate
      ? new Date(row.dueDate)
      : new Date(),
    completed: row.completed === 1,
    priority: row.priority ?? "",
  }));
}

export async function getTask(
  id: number
): Promise<Task | null> {
  const result = await db.select<any[]>(
    "SELECT * FROM task WHERE id = ?",
    [id]
  );

  if (result.length === 0) {
    return null;
  }

  const row = result[0];

  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    dueDate: row.dueDate
      ? new Date(row.dueDate)
      : new Date(),
    completed: row.completed === 1,
    priority: row.priority ?? "",
  };
}

export async function updateTask(
  task: Task
): Promise<void> {
  await db.execute(
    `
    UPDATE task
    SET
      title = ?,
      description = ?,
      dueDate = ?,
      completed = ?,
      priority = ?
    WHERE id = ?
    `,
    [
      task.title,
      task.description,
      task.dueDate ? task.dueDate.toISOString() : null,
      task.completed ? 1 : 0,
      task.priority,
      task.id,
    ]
  );
}

export async function deleteTask(
  id: number
): Promise<void> {
  await db.execute(
    "DELETE FROM task WHERE id = ?",
    [id]
  );
}