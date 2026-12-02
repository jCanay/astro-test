import type { APIRoute } from "astro";
import db from "../../lib/database";
import { getRewardUnlockTime } from "../../lib/rewards";

export const prerender = false;

export const POST: APIRoute = async ({ request }) => {
  try {
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return new Response(JSON.stringify({ error: "El cuerpo de la solicitud no es válido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (body === null || typeof body !== "object" || !("id" in body)) {
      return new Response(JSON.stringify({ error: "ID no válido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const id = Number(body.id);

    if (!Number.isInteger(id) || id < 1) {
      return new Response(JSON.stringify({ error: "ID no válido" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const premio = db.prepare("SELECT id, fecha AS date FROM premios WHERE id = ?").get(id) as
      { id: number; date: string } | undefined;

    if (!premio) {
      return new Response(JSON.stringify({ error: "Premio no encontrado" }), {
        status: 404,
        headers: { "Content-Type": "application/json" },
      });
    }

    if (Date.now() < getRewardUnlockTime(premio.date)) {
      return new Response(JSON.stringify({ error: "Este regalo todavía no está disponible" }), {
        status: 409,
        headers: { "Content-Type": "application/json" },
      });
    }

    db.prepare(
      `
      UPDATE premios
      SET state = 'OPENED'
      WHERE id = ?
    `,
    ).run(id);

    return new Response(
      JSON.stringify({
        success: true,
        id,
        premioDesbloqueado: true,
      }),
      {
        status: 200,
        headers: {
          "Content-Type": "application/json",
        },
      },
    );
  } catch (error) {
    console.error("ERROR AL DESBLOQUEAR PREMIO:", error);

    return new Response(JSON.stringify({ error: "Error al desbloquear el premio" }), {
      status: 500,
      headers: {
        "Content-Type": "application/json",
      },
    });
  }
};
