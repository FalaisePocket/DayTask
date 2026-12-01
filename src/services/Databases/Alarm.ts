
import type { Alarm } from "../Models";
import { db } from "./Database";

export async function createAlarm(
  alarm: Omit<Alarm, "id">
): Promise<number> {
  const result = await db.execute(
    `
    INSERT INTO alarms (
      name,
      time,
      date,
      repeatsOn,
      ringtone,
      enabled
    )
    VALUES (?, ?, ?, ?, ?, ?)
    `,
    [
      alarm.name,
      alarm.time,
      alarm.date.toISOString(),
      JSON.stringify(alarm.repeatsOn),
      alarm.ringtone,
      alarm.enabled ? 1 : 0,
    ]
  );

  return result.lastInsertId as number;
}


export async function getAlarms(): Promise<Alarm[]> {
  const result = await db.select<any[]>("SELECT * FROM alarms");

  return result.map((row) => ({
    id: row.id,
    name: row.name,
    time: row.time,
    date: new Date(row.date),
    repeatsOn: row.repeatsOn
      ? JSON.parse(row.repeatsOn)
      : [],
    ringtone: row.ringtone,
    enabled: row.enabled === 1,
  }));
}

export async function getAlarm(
  id: number
): Promise<Alarm | null> {
  const result = await db.select<any[]>(
    "SELECT * FROM alarms WHERE id = ?",
    [id]
  );

  if (result.length === 0) return null;

  const row = result[0];

  return {
    id: row.id,
    name: row.name,
    time: row.time,
    date: new Date(row.date),
    repeatsOn: row.repeatsOn
      ? JSON.parse(row.repeatsOn)
      : [],
    ringtone: row.ringtone,
    enabled: row.enabled === 1,
  };
}


export async function updateAlarm(
  alarm: Alarm
): Promise<void> {
  await db.execute(
    `
    UPDATE alarms
    SET
      name = ?,
      time = ?,
      date = ?,
      repeatsOn = ?,
      ringtone = ?,
      enabled = ?
    WHERE id = ?
    `,
    [
      alarm.name,
      alarm.time,
      alarm.date.toISOString(),
      JSON.stringify(alarm.repeatsOn),
      alarm.ringtone,
      alarm.enabled ? 1 : 0,
      alarm.id,
    ]
  );
}


export async function deleteAlarm(
  id: number
): Promise<void> {
  await db.execute(
    "DELETE FROM alarms WHERE id = ?",
    [id]
  );
}