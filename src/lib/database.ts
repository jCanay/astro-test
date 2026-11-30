import Database from "better-sqlite3";
import path from "node:path";

const rutaDB = path.join(process.cwd(), "data", "advent.db");

const db = new Database(rutaDB);

db.exec(`
  CREATE TABLE IF NOT EXISTS premios (
    id INTEGER PRIMARY KEY,
    date TEXT NOT NULL,
    state TEXT NOT NULL,
		code TEXT NOT NULL,
    hint TEXT NOT NULL,
    imgUrl TEXT NOT NULL,
    title TEXT NOT NULL,
		desc TEXT NOT NULL
  )
`);

export default db;

// const mock = {
//   id: 1,
//   date: "2026-12-01T00:00:00",
//   state: "WAITING",
//   hint: "",
//   imgUrl: "",
//   title: "",
//   desc: "",
// };

// const mock1 = {
//   id: 1,
//   date: "2026-12-01T00:00:00",
//   state: "WAITING",
//   hint: "El primero de muchos...",
//   imgUrl: "ana-huang.jpg",
//   title: "Rey De La Ira",
//   desc: "",
// };

// const mock2 = {
//   id: 1,
//   date: "2026-12-02T00:00:00",
//   state: "WAITING",
//   hint: "¿Calicó?",
//   imgUrl: "calico.jpg",
//   title: "Taza Avellana",
//   desc: "calico.jpg",
// };

// const mock3 = {
//   id: 1,
//   date: "2026-12-03T00:00:00",
//   state: "WAITING",
//   hint: "El primero de muchos...",
//   imgUrl: "Tenemos algo entre manos...",
//   title: "Squishy Navideño",
//   desc: "",
// };
