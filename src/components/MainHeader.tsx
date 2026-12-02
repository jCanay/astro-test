import { useEffect, useMemo, useState } from "react";
import { useCounter } from "../hooks/useCounter";
import type { RemainingTime } from "../lib/counter";
import { getNextUnlockTime, type Reward } from "../lib/rewards";
import "./css/main-header.css";
import MainCounter from "./MainCounter";
import MuteCheckbox from "./MuteCheckbox";

export default function MainHeader() {
  const [rewards, setRewards] = useState<Reward[]>([]);
  const [nextUnlockTime, setNextUnlockTime] = useState<number | null>(null);
  const [hasLoaded, setHasLoaded] = useState(false);
  const [error, setError] = useState("");
  const targetDate = useMemo(() => new Date(nextUnlockTime ?? Date.now()), [nextUnlockTime]);
  const { time } = useCounter({ targetDate });

  useEffect(() => {
    const controller = new AbortController();
    let refreshTimeout: number | undefined;

    const cargarPremios = async () => {
      try {
        const respuesta = await fetch("/api/premios", { signal: controller.signal });

        if (!respuesta.ok) {
          throw new Error("No se pudo cargar el calendario");
        }

        const datos: Reward[] = await respuesta.json();
        const nextUnlock = getNextUnlockTime(datos);

        setRewards(datos);
        setNextUnlockTime(nextUnlock);
        setHasLoaded(true);
        setError("");

        if (nextUnlock !== null) {
          refreshTimeout = window.setTimeout(
            cargarPremios,
            Math.max(0, nextUnlock - Date.now() + 100),
          );
        }
      } catch (error) {
        if (controller.signal.aborted) return;
        console.error(error);
        setHasLoaded(true);
        setError("No se pudo cargar el calendario. Reintentando...");
        refreshTimeout = window.setTimeout(cargarPremios, 5000);
      }
    };

    cargarPremios();

    return () => {
      controller.abort();
      if (refreshTimeout !== undefined) window.clearTimeout(refreshTimeout);
    };
  }, []);

  const formatRelativeTime = (time: RemainingTime): string => {
    if (time.day === 0) {
      return "dentro de poco";
    }

    if (time.day === 1) {
      return "mañana";
    }

    return `en ${time.day} días`;
  };

  const availableCount = rewards.filter((reward) => reward.state === "LOCKED").length;

  return (
    <header>
      <div className="wrapper">
        <section>
          <h2>
            {!hasLoaded ? (
              "Cargando calendario..."
            ) : error ? (
              error
            ) : availableCount > 0 ? (
              <>
                Hay {availableCount}{" "}
                {availableCount === 1 ? "regalo disponible" : "regalos disponibles"}
                {nextUnlockTime !== null && <>, siguiente en:</>}
              </>
            ) : nextUnlockTime === null ? (
              "No hay más regalos programados"
            ) : (
              <>
                El próximo regalo se desbloquea <span>{formatRelativeTime(time)}</span>
              </>
            )}
          </h2>
          {hasLoaded && !error && (
            <MainCounter
              time={nextUnlockTime === null ? null : time}
              message={availableCount > 0 ? "Hay regalos disponibles" : "Fin del calendario"}
            />
          )}
        </section>
        <MuteCheckbox />
      </div>
    </header>
  );
}
