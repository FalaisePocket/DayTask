import Database from "@tauri-apps/plugin-sql";


export const db = await Database.load("sqlite:app.db");


export async function initDatabase() {
    await db.execute(`
        CREATE TABLE IF NOT EXISTS alarms (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT,
            time TEXT NOT NULL,
            date TEXT,
            repeatsOn TEXT,
            ringtone TEXT,
            enabled INTEGER DEFAULT 1 NOT NULL
        );
    `);
    //Crea el resto de bases de datos dentro de este bloque
    await db.execute(`
        CREATE TABLE IF NOT EXISTS task (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            title TEXT NOT NULL,
            description TEXT,
            dueDate TEXT,
            completed BOOLEAN DEFAULT FALSE NOT NULL,
            priority TEXT
        );
    `);
}
