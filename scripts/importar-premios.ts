import { fileURLToPath } from "node:url";
import { closeDatabase, importRewards, readRewards } from "./importar-json.ts";

const verbose = process.argv.includes("--verbose");
const rutaJSON = fileURLToPath(new URL("../src/data/advent.json", import.meta.url));

try {
  importRewards(readRewards(rutaJSON), "advent.json", verbose);
} catch (error) {
  console.error("No se pudieron importar los premios reales:", error);
  process.exitCode = 1;
} finally {
  closeDatabase();
}
