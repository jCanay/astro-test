import { closeDatabase, importRewards, type RewardRecord } from "./importar-json.ts";

const verbose = process.argv.includes("--verbose");
const intervalo = 10_000;
const ahora = Date.now();
const rewards: RewardRecord[] = Array.from({ length: 24 }, (_, index) => ({
  id: index + 1,
  date: new Date(ahora + intervalo * (index + 1)).toISOString(),
  state: "WAITING",
  code: "aaa",
  hint: "El primero de muchos...",
  imgUrl: "ana-huang.jpg",
  title: `Rey de la Ira`,
  desc: "Pa que vuelvas a leer los libros estos guarrindongos que te gustan, jejeje.",
}));

try {
  importRewards(rewards, "mock dinámico", verbose);
} catch (error) {
  console.error("No se pudieron importar los premios de prueba:", error);
  process.exitCode = 1;
} finally {
  closeDatabase();
}
