import fs from "node:fs";
import db from "../src/lib/database.ts";

export interface RewardRecord {
  id: number;
  date: string;
  state: string;
  code: string;
  hint: string;
  imgUrl: string;
  title: string;
  desc: string;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function validateRewards(value: unknown): RewardRecord[] {
  if (!Array.isArray(value) || value.length === 0) {
    throw new Error("El JSON debe contener una lista de premios no vacía.");
  }

  const ids = new Set<number>();

  return value.map((item, index) => {
    if (!isRecord(item)) {
      throw new Error(`El premio de la posición ${index + 1} no es un objeto válido.`);
    }

    const { id, date, state, code, hint, imgUrl, title, desc } = item;

    if (typeof id !== "number" || !Number.isInteger(id) || id < 1 || ids.has(id)) {
      throw new Error(
        `El ID del premio en la posición ${index + 1} no es válido o está duplicado.`,
      );
    }

    if (
      typeof date !== "string" ||
      Number.isNaN(new Date(date).getTime()) ||
      typeof state !== "string" ||
      typeof code !== "string" ||
      typeof hint !== "string" ||
      typeof imgUrl !== "string" ||
      typeof title !== "string" ||
      typeof desc !== "string"
    ) {
      throw new Error(`Los datos del premio ${id} no respetan el esquema esperado.`);
    }

    ids.add(id);

    return { id, date, state, code, hint, imgUrl, title, desc };
  });
}

export function readRewards(filePath: string): RewardRecord[] {
  const parsed: unknown = JSON.parse(fs.readFileSync(filePath, "utf8"));

  if (!isRecord(parsed) || !("rewards" in parsed)) {
    throw new Error("El JSON debe tener una propiedad rewards.");
  }

  return validateRewards(parsed.rewards);
}

export function importRewards(records: unknown, sourceName: string, verbose: boolean): void {
  const rewards = validateRewards(records);
  const insertReward = db.prepare(`
    INSERT INTO premios (id, fecha, state, code, hint, imgUrl, title, desc)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const replaceRewards = db.transaction(() => {
    db.prepare("DELETE FROM premios").run();

    for (const reward of rewards) {
      insertReward.run(
        reward.id,
        reward.date,
        reward.state,
        reward.code,
        reward.hint,
        reward.imgUrl,
        reward.title,
        reward.desc,
      );
    }
  });

  replaceRewards();
  console.log(`${rewards.length} premios importados desde ${sourceName}.`);

  if (verbose) {
    console.log(db.prepare("SELECT id, fecha AS date, state FROM premios ORDER BY id").all());
  }
}

export function closeDatabase(): void {
  db.close();
}
