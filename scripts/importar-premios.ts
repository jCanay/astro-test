import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const verbose = process.argv.includes("--verbose");
const db = new Database(path.join(process.cwd(), "data", "advent.db"));

const rutaJSON = path.join(process.cwd(), "src", "data", "advent.json");

const datos = JSON.parse(fs.readFileSync(rutaJSON, "utf-8"));

const insertar = db.prepare(`
  INSERT OR REPLACE INTO premios
  (id, date, state, code, hint, imgUrl, title, desc)
  VALUES (?, ?, ?, ?, ?, ?, ?, ?)
`);

const importar = db.transaction(() => {
  for (const premio of datos.rewards) {
    insertar.run(
      premio.id,
      premio.date,
      premio.state,
      premio.code,
      premio.hint,
      premio.imgUrl,
      premio.title,
      premio.desc,
    );
  }
});

importar();

console.log("Premios importados correctamente.");

if (verbose) {
  const premios = db
    .prepare(
      `
  SELECT id, date
  FROM premios
  ORDER BY id
`,
    )
    .all();

  console.log(premios);
}

db.close();
