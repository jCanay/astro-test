import type { APIRoute } from "astro";
import db from "../../lib/database";
import { getRewardUnlockTime } from "../../lib/rewards";

export const prerender = false;

export const GET: APIRoute = () => {
  try {
    const premios = db
      .prepare(
        `
      SELECT id, fecha AS date, state, code, hint, imgUrl, title, desc
      FROM premios
      ORDER BY id
    `,
      )
      .all() as {
      id: number;
      date: string;
      state: string;
      code: string;
      hint: string;
      imgUrl: string;
      title: string;
      desc: string;
    }[];

    const now = Date.now();
    const resultado = premios.map((premio) => ({
      ...premio,
      state:
        premio.state === "WAITING" && getRewardUnlockTime(premio.date) <= now
          ? "LOCKED"
          : premio.state,
    }));

    return new Response(JSON.stringify(resultado), {
      status: 200,
      headers: {
        "Content-Type": "application/json",
      },
    });
  } catch (error) {
    console.error("ERROR AL CONSULTAR PREMIOS:", error);

    return new Response(JSON.stringify({ error: "No se pudieron cargar los premios" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};
