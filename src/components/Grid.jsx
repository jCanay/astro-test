import { useEffect, useState } from "react";
import ModernGift, { Colors, State } from "./Gift/ModernGift";
import { getNextUnlockTime } from "../lib/rewards";

const giftDesigns = [
	{ bgImageSrc: "/gift/square1.svg", bgColor: Colors.yellow },
	{ bgImageSrc: "/gift/square2.svg", bgColor: Colors.blue },
	{ bgImageSrc: "/gift/square3.svg", bgColor: Colors.olive, labelPos: "tr" },
	{ bgImageSrc: "/gift/square4.svg", bgColor: Colors.green },
	{ bgImageSrc: "/gift/square5.svg", bgColor: Colors.red },
	{ bgImageSrc: "/gift/square6.svg", bgColor: Colors.olive },
	{ bgImageSrc: "/gift/square15.svg", bgColor: Colors.blue, labelPos: "tr" },
	{ bgImageSrc: "/gift/square8.svg", bgColor: Colors.red },
	{ bgImageSrc: "/gift/square7.svg", bgColor: Colors.green },
	{ bgImageSrc: "/gift/square9.svg", bgColor: Colors.blue, labelPos: "tr" },
	{ bgImageSrc: "/gift/square11.svg", bgColor: Colors.red },
	{ bgImageSrc: "/gift/square12.svg", bgColor: Colors.yellow },
	{ bgImageSrc: "/gift/square13.svg", bgColor: Colors.blue, labelPos: "tl" },
	{ bgImageSrc: "/gift/square14.svg", bgColor: Colors.olive },
	{ bgImageSrc: "/gift/square15.svg", bgColor: Colors.yellow },
	{ bgImageSrc: "/gift/square9.svg", bgColor: Colors.blue },
	{ bgImageSrc: "/gift/square17.svg", bgColor: Colors.green },
	{ bgImageSrc: "/gift/square18.svg", bgColor: Colors.blue },
	{ bgImageSrc: "/gift/square19.svg", bgColor: Colors.red },
	{ bgImageSrc: "/gift/square20.svg", bgColor: Colors.green },
	{ bgImageSrc: "/gift/square22.svg", bgColor: Colors.red, labelPos: "bl" },
	{ bgImageSrc: "/gift/square21.svg", bgColor: Colors.yellow },
	{ bgImageSrc: "/gift/square16.svg", bgColor: Colors.olive, labelPos: "bl" },
	{ bgImageSrc: "/gift/square25.svg", bgColor: Colors.blue, labelPos: "tl" },
];

const giftStates = {
	WAITING: State.WAITING,
	LOCKED: State.LOCKED,
	UNLOCKED: State.UNLOCKED,
	OPENED: State.OPENED,
	READY: State.READY,
};

export default function Grid() {
	const [premios, setPremios] = useState([]);
	const [error, setError] = useState("");

	useEffect(() => {
		const controller = new AbortController();
		let refreshTimeout;

		const cargarPremios = async () => {
			try {
				const respuesta = await fetch("/api/premios", { signal: controller.signal });

				if (!respuesta.ok) {
					throw new Error("No se pudieron cargar los premios");
				}

				const datos = await respuesta.json();
				if (!Array.isArray(datos)) {
					throw new Error("La respuesta de premios no tiene un formato válido");
				}

				setPremios(datos);

				setError("");

				const nextUnlockTime = getNextUnlockTime(datos);
				if (nextUnlockTime !== null) {
					refreshTimeout = window.setTimeout(
						cargarPremios,
						Math.max(0, nextUnlockTime - Date.now() + 100),
					);
				}
			} catch (error) {
				if (error.name === "AbortError") return;
				console.error(error);
				setError("No se pudieron cargar los regalos. Inténtalo de nuevo más tarde.");
				refreshTimeout = window.setTimeout(cargarPremios, 5000);
			}
		};

		cargarPremios();
		return () => {
			controller.abort();
			if (refreshTimeout !== undefined) window.clearTimeout(refreshTimeout);
		};
	}, []);

	return (
		<div className="grid">
			{error && <p role="alert">{error}</p>}
			{!error &&
				premios.map((premio, index) => {
					const design = giftDesigns[index % giftDesigns.length];
					const giftProps = {
						...premio,
						state: giftStates[premio.state] ?? State.WAITING,
						label: premio.id,
						...design,
					};

					return <ModernGift key={index} {...giftProps} data={premio} />;
					return <ModernGift key={`${premio.id}-${premio.state}`} {...giftProps} />;
				})}
		</div>
	);
}
