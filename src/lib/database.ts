import Database from "better-sqlite3";
import path from "node:path";

const rutaDB = path.join(process.cwd(), "data", "advent.db");

const db = new Database(rutaDB);

db.exec(`
  CREATE TABLE IF NOT EXISTS premios (
    id INTEGER PRIMARY KEY,
    fecha TEXT NOT NULL,
    state TEXT NOT NULL,
    code TEXT NOT NULL,
    hint TEXT NOT NULL,
    imgUrl TEXT NOT NULL,
    title TEXT NOT NULL,
    desc TEXT NOT NULL
  )
`);

const columns = db.pragma("table_info(premios)") as { name: string }[];

if (
  columns.some((column) => column.name === "date") &&
  !columns.some((column) => column.name === "fecha")
) {
  db.exec('ALTER TABLE premios RENAME COLUMN "date" TO "fecha"');
}

export default db;
