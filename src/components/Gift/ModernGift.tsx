import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import "./modern-gift.css";
import GiftBox from "./GiftBox.tsx";
import { createTimeline } from "animejs";
import VanillaTilt from "vanilla-tilt";
import { pauseSound, playSound } from "../../lib/sounds.ts";
import Confetti from "react-confetti";

const codes = ["aaa", "bbb", "ccc"];

const mock = {
  id: 1,
  date: "2026-12-01T00:00:00",
  state: "WAITING",
  hint: "",
  imgUrl: "",
  title: "",
  desc: "",
};

const mock_locked = {
  id: 1,
  fecha: "2026-12-01T00:00:00",
  premio: "",
  hint: "",
  state: "LOCKED",
};

const mock_unlocked = {
  id: 1,
  fecha: "2026-12-01T00:00:00",
  premio: "",
  hint: "",
  state: "UNLOCKED",
};

export enum Colors {
  red = "#9f3b46",
  green = "#a8cc61",
  blue = "#99c3d1",
  yellow = "#efba50",
  olive = "#459d8b",
  brown = "#9b7d7a",
  white = "#fff",
}

export enum State {
  WAITING, // Esperando a que pueda ser desbloqueado
  LOCKED, // Bloqueado, aun no se puede abrir
  UNLOCKED, // Desbloqueado, pero aún no abierto
  OPENED, // Abierto, pero sin ver animación
  READY, //
}

interface TiltElement extends HTMLElement {
  vanillaTilt?: VanillaTilt;
}

interface DialogTiltElement extends HTMLDialogElement {
  vanillaTilt?: VanillaTilt;
}

interface Props {
  state: State;
  label: number;
  color?: Colors;
  bgColor: Colors;
  bgImageSrc?: string;
  labelPos?: "center" | "tr" | "tl" | "br" | "bl";
  children?: ReactNode;
}

interface Coords {
  x: number;
  y: number;
}

const playAnimation = (element: HTMLElement | null, state: State) => {
  if (!element) return;
  const offset = 3;

  let timeline;

  switch (state) {
    case State.WAITING:
      timeline = createTimeline()
        .add(element, {
          x: `${offset}px`,
          ease: "inOut",
        })
        .add(element, {
          x: `-${offset}px`,
          ease: "inOut",
        })
        .add(element, {
          x: `${offset}px`,
          ease: "inOut",
        })
        .add(element, {
          x: `-${offset}px`,
          ease: "inOut",
        })
        .add(element, {
          x: "0px",
          ease: "inOut",
        })
        .stretch(250);

      timeline.play();
      break;
    default:
      break;
  }
};

export default function ModernGift({
  state = State.WAITING,
  label,
  color = Colors.white,
  bgColor,
  bgImageSrc,
  labelPos = "center",
}: Props) {
  const [currentState, setCurrentState] = useState<State>(state);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dialogRef = useRef<DialogTiltElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<TiltElement>(null);
  const articleRef = useRef<TiltElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const [origin, setOrigin] = useState<Coords>({ x: 0, y: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [hideControls, setHideControls] = useState(false);

  useEffect(() => {
    const updateSize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const modal = dialogRef.current;
    if (!modal) return;

    if (isModalOpen && !modal.open) modal.showModal();
    else if (!isModalOpen && modal.open) modal.close();
  }, [isModalOpen]);

  useEffect(() => {
    const node = articleRef.current;
    if (!node) return;

    VanillaTilt.init(node, {
      max: 15, // Ángulo máximo de inclinación
      speed: 400, // Velocidad de la transición
      scale: 1.0, // Ligero zoom al pasar el ratón
      glare: true, // Efecto de brillo
      perspective: 500,
      "max-glare": 0.6, // Intensidad del brillo (0 a 1)
      gyroscope: true, // Boolean to enable/disable device orientation detection,
      gyroscopeMinAngleX: -30, // This is the bottom limit of the device angle on X axis, meaning that a device rotated at this angle would tilt the element as if the mouse was on the left border of the element;
      gyroscopeMaxAngleX: 30, // This is the top limit of the device angle on X axis, meaning that a device rotated at this angle would tilt the element as if the mouse was on the right border of the element;
      gyroscopeMinAngleY: -30, // This is the bottom limit of the device angle on Y axis, meaning that a device rotated at this angle would tilt the element as if the mouse was on the top border of the element;
      gyroscopeMaxAngleY: 30,
    });

    return () => node.vanillaTilt?.destroy();
  }, []);

  useEffect(() => {
    const node = modalRef.current;
    if (!node) return;

    VanillaTilt.init(node, {
      max: 15, // Ángulo máximo de inclinación
      speed: 400, // Velocidad de la transición
      scale: 1.0, // Ligero zoom al pasar el ratón
      glare: true, // Efecto de brillo
      "max-glare": 0.4, // Intensidad del brillo (0 a 1)
      gyroscope: true, // Boolean to enable/disable device orientation detection,
      gyroscopeMinAngleX: -25, // This is the bottom limit of the device angle on X axis, meaning that a device rotated at this angle would tilt the element as if the mouse was on the left border of the element;
      gyroscopeMaxAngleX: 25, // This is the top limit of the device angle on X axis, meaning that a device rotated at this angle would tilt the element as if the mouse was on the right border of the element;
      gyroscopeMinAngleY: -25, // This is the bottom limit of the device angle on Y axis, meaning that a device rotated at this angle would tilt the element as if the mouse was on the top border of the element;
      gyroscopeMaxAngleY: 25,
    });

    return () => node.vanillaTilt?.destroy();
  }, []);

  const handleOpenModal = () => {
    const node = articleRef.current;
    if (!node) return;

    playAnimation(node, currentState);

    if (currentState === State.WAITING) return;

    // Medimos la caja del regalo justo antes de abrir el modal
    const rect = node.getBoundingClientRect();
    const elemCenterX = rect.left + rect.width / 2;
    const elemCenterY = rect.top + rect.height / 2;

    const screenCenterX = window.innerWidth / 2;
    const screenCenterY = window.innerHeight / 2;

    setOrigin({
      x: elemCenterX - screenCenterX,
      y: elemCenterY - screenCenterY,
    });

    setIsModalOpen(true);
  };

  const handleModalClick = (event: MouseEvent<HTMLDialogElement>) => {
    // Change modal state
    if (event.target === event.currentTarget) {
      setIsModalOpen(false);
    }
  };

  const renderSticker = (state: State) => {
    switch (state) {
      case State.WAITING:
        return (
          <div className="sticker">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              stroke-width="2"
              stroke-linecap="round"
              stroke-linejoin="round"
            >
              <path d="M5 22h14" />
              <path d="M5 2h14" />
              <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
              <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
            </svg>
          </div>
        );
      // case State.LOCKED:
      //   return (
      //     <div className="sticker">
      //     </div>
      //   );
      default:
        return;
    }
  };

  const getBgImg = () => {
    switch (currentState) {
      case State.WAITING:
      case State.LOCKED:
        return `url("/svg/strongbox.svg")`;
      default:
        return bgImageSrc ? `url("${bgImageSrc}")` : undefined;
    }
  };

  const renderLabel = () => {
    switch (currentState) {
      case State.WAITING:
      case State.LOCKED:
        return;
      default:
        return <span className="label">{label}</span>;
    }
  };

  const handleUnlockBtn = async () => {
    if (!checkCode()) return;

    await playOpeningAnimation();

    setCurrentState(State.READY);
  };

  const checkCode = () => {
    const value = codeRef.current?.value.trim().toLowerCase() ?? "";

    if (!codes.includes(value)) {
      alert("El código no es válido");
      return false;
    }
    return true;
  };

  const playOpeningAnimation = async () => {
    // Init animation
    setHideControls(true);
    playBoxOpeningAnimation();
    pauseSound("bgMusic", { fadeDuration: 200 });
    playSound("openGift");

    // Remove the posibility to miss out the animation (no F5 control)
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.style.pointerEvents = "none";
      dialog.classList.add("hide");
    }

    const spotlight = spotlightRef.current;
    if (spotlight) spotlight.classList.add("active");

    // Wait for the animation to finish
    new Promise((r) => setTimeout(r, 2000)).then(() => {
      setHideControls(true);
    });
    await new Promise((r) => setTimeout(r, 5000));

    // Cleanup
    if (dialog) {
      dialog.style.pointerEvents = "all";
      dialog.classList.remove("hide");
    }
    if (spotlight) spotlight.classList.remove("active");

    setShowConfetti(true);
    playSound("bgMusic", { fadeDuration: 500, loop: true });
  };

  const playBoxOpeningAnimation = () => {
    const timeline = createTimeline()
      .add(".lid", {
        delay: 100,
        duration: 1000,
        ease: "inOutBack",
        translateY: "-100px",
      })
      .add(".lid", {
        delay: 500,
        duration: 1000,
        ease: "inExpo",
        rotate: "-60deg",
        translateY: "-250px",
        translateX: "-100px",
        opacity: "0",
      });

    timeline.play();
  };

  return (
    <>
      <article
        ref={articleRef}
        className={`gift pos-${labelPos} ${State[currentState]}`}
        style={
          {
            "--box": bgColor,
            "--bgImgUrl": getBgImg(),
            color,
            // backgroundImage: getBgImg(),
          } as React.CSSProperties
        }
      >
        <button
          className="gift-trigger"
          type="button"
          aria-haspopup="dialog"
          aria-controls={`modal${label}`}
          aria-label={`Abrir regalo ${label}`}
          onClick={handleOpenModal}
        >
          {renderSticker(currentState)}
          {renderLabel()}
        </button>
      </article>

      <dialog
        ref={dialogRef}
        id={`modal${label}`}
        className="gift-modal"
        aria-label={`Regalo ${label}`}
        onClose={() => setIsModalOpen(false)}
        onClick={handleModalClick}
        style={
          {
            "--origin-x": `${origin.x}px`,
            "--origin-y": `${origin.y}px`,
          } as React.CSSProperties
        }
      >
        <section ref={modalRef}>
          <div className="wrapper">
            <GiftBox color="yellow" label={1} maxWidth="30rem" />
            <div ref={noteRef} className="note">
              <img></img>
              <h4>Regalo del día {label}</h4>
              <p>
                Lorem ipsum dolor sit amet consectetur adipisicing elit. Aperiam incidunt
                exercitationem dignissimos soluta quasi, ipsam dolorem sunt! Iure hic eveniet
                corrupti asperiores vitae consequuntur suscipit saepe, nulla quae molestias sunt!
              </p>
            </div>
            <span>{label}</span>
            {!hideControls && currentState == State.LOCKED && (
              <>
                <input ref={codeRef} type="text" />
                <button onClick={handleUnlockBtn} type="button">
                  Unlock
                </button>
              </>
            )}
          </div>
        </section>
        <div ref={spotlightRef} className="spotlight"></div>
        {showConfetti && (
          <Confetti
            width={windowSize.width}
            height={windowSize.height}
            numberOfPieces={500}
            tweenDuration={2000}
            recycle={false}
            gravity={0.45}
            initialVelocityY={{ min: 5, max: 15 }}
            onConfettiComplete={() => setShowConfetti(false)}
            style={{ position: "fixed", inset: 0, zIndex: 200, pointerEvents: "none" }}
          />
        )}
      </dialog>
    </>
  );
}
