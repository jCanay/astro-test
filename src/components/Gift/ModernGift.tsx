import { useEffect, useRef, useState, type MouseEvent, type ReactNode } from "react";
import "./modern-gift.css";
import GiftBox from "./GiftBox.tsx";
import { animate, createTimeline } from "animejs";
import VanillaTilt from "vanilla-tilt";
import { pauseSound, playSound } from "../../lib/sounds.ts";
import Confetti from "react-confetti";
import { usePremios } from "../../hooks/usePremios.tsx";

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
  WAITING = "WAITING", // Esperando a que pueda ser desbloqueado
  LOCKED = "LOCKED", // Bloqueado, aun no se puede abrir
  UNLOCKED = "UNLOCKED", // Desbloqueado, pero aún no abierto
  OPENED = "OPENED", // Abierto, pero sin ver animación
  READY = "READY", // Ya abierto, premio visto
}

interface TiltElement extends HTMLElement {
  vanillaTilt?: VanillaTilt;
}

interface DialogTiltElement extends HTMLDialogElement {
  vanillaTilt?: VanillaTilt;
}

export interface PremioData {
  id: number;
  date: string;
  state: State;
  code: string;
  hint: string;
  imgUrl: string;
  title: string;
  desc: string;
}

interface Props {
  data: PremioData;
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
  data,
  state = State.WAITING,
  label,
  color = Colors.white,
  bgColor,
  bgImageSrc,
  labelPos = "center",
}: Props) {
  const [currentState, setCurrentState] = useState<State>(state);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [origin, setOrigin] = useState<Coords>({ x: 0, y: 0 });
  const [showConfetti, setShowConfetti] = useState(false);
  const [windowSize, setWindowSize] = useState({ width: 0, height: 0 });
  const [hideControls, setHideControls] = useState(false);

  const { postState } = usePremios();

  const dialogRef = useRef<DialogTiltElement>(null);
  const spotlightRef = useRef<HTMLDivElement>(null);
  const noteRef = useRef<HTMLDivElement>(null);
  const modalRef = useRef<TiltElement>(null);
  const articleRef = useRef<TiltElement>(null);
  const codeRef = useRef<HTMLInputElement>(null);
  const giftRef = useRef<HTMLElement>(null);
  const lidRef = useRef<SVGSVGElement>(null);
  const baseRef = useRef<SVGSVGElement>(null);
  const controlsRef = useRef<HTMLDivElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const updateSize = () => {
      setWindowSize({ width: window.innerWidth, height: window.innerHeight });
    };
    updateSize();
    window.addEventListener("resize", updateSize);
    return () => window.removeEventListener("resize", updateSize);
  }, []);

  useEffect(() => {
    const setStates = () => {
      const savedState = data.state as State;
      setCurrentState(savedState);

      if (data.state == State.OPENED) setCSSToOpened();
    };

    setStates();
  }, [data]);

  useEffect(() => {
    const checkCSS = () => {
      if (currentState == State.OPENED) setCSSToOpened();
    };

    checkCSS();
  }, [currentState]);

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
    if (currentState == State.OPENED) setCSSToOpened();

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
    if (currentState == State.OPENED) setCSSToOpened();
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

    const newState = await postState(data, State.UNLOCKED);
    setCurrentState((current) => newState ?? current);

    await playOpeningAnimation();

    setCSSToOpened();
    const finalState = await postState(data, State.OPENED);
    setCurrentState((current) => finalState ?? current);
  };

  const checkCode = () => {
    if (data?.code === null) return;

    const value = codeRef.current?.value.trim().toLowerCase() ?? "";

    if (value != data.code) {
      alert("El código no es válido");
      return false;
    }

    return true;
  };

  const playOpeningAnimation = async () => {
    // Remove the posibility to miss out the animation (no F5 control)
    const dialog = dialogRef.current;
    if (dialog) {
      dialog.style.pointerEvents = "none";
      dialog.classList.add("hide");
    }

    const spotlight = spotlightRef.current;
    if (spotlight) spotlight.classList.add("active");

    // Init animation
    setHideControls(true);
    playBoxOpeningAnimation();
    pauseSound("bgMusic", { fadeDuration: 200 });
    playSound("openGift");

    // Wait for the animation to finish
    new Promise((r) => setTimeout(r, 2000)).then(() => {
      setHideControls(true);
    });
    await new Promise((r) => setTimeout(r, 5300));

    // Cleanup
    if (dialog) {
      await new Promise((r) => setTimeout(r, 2000));
      dialog.style.pointerEvents = "all";
      dialog.classList.remove("hide");
    }
    if (spotlight) spotlight.classList.remove("active");

    setShowConfetti(true);
  };

  const setCSSToOpened = () => {
    const gift = giftRef.current;
    const lid = lidRef.current;
    const base = baseRef.current;
    const note = noteRef.current;
    const container = containerRef.current;

    if (!gift || !lid || !base || !note || !container) return;

    gift.style.opacity = "0";
    note.style.transform = `translateZ(60px) translateY(0px) scaleY(100%) `;
    container.style.filter = "blur(0px)";
    console.log(gift.style.opacity);
  };

  const playBoxOpeningAnimation = () => {
    const gift = giftRef.current;
    const lid = lidRef.current;
    const base = baseRef.current;
    const note = noteRef.current;
    const container = containerRef.current;

    if (!gift || !lid || !base || !note || !container) return;

    const shake = animate(gift, {
      rotateZ: ["0deg", "-5deg", "5deg", "-5deg", "5deg", "0deg"],
      duration: 1000,
      playbackEase: "inOutBack",
      autoplay: false,
    });

    const spin = animate(note, {
      rotateX: ["180deg", "720deg"],
      duration: 2000,
      playbackEase: "inOutExpo",
      autoplay: false,
    });

    const timeline = createTimeline()
      .set(lid, {
        translateY: "0px",
        translateX: "0px",
        translateZ: "0px",
        scale: "100%",
        opacity: "1",
      })
      .set(gift, {
        translateZ: "50px",
      })
      .set(note, {
        translateZ: "45px",
        translateY: "-45px",
        scaleY: "20%",
      })
      .label("start")
      .sync(shake)
      .add(lid, {
        duration: 500,
        ease: "outQuad",
        translateY: "20px",
      })
      .label("lidDown")
      .add(note, {
        translateY: ["-45px", "-250px"],
        duration: 1750,
        ease: "inOutExpo",
      })
      .add(
        note,
        {
          scaleY: "100%",
          duration: 900,
          ease: "inOutExpo",
        },
        "lidDown+=400",
      )
      .add(
        base,
        {
          ease: "inOut",
          opacity: "0",
          duration: 500,
        },
        "lidDown+=1000",
      )
      .label("noteUp")
      .add(
        note,
        {
          translateZ: "60px",
          duration: 1000,
          ease: "inOut",
        },
        "lidDown+=2000",
      )
      .sync(spin, "lidDown+=700")
      .add(
        note,
        {
          translateY: ["-250px", "0px"],
          duration: 2000,
          ease: "inOutExpo",
        },
        "lidDown+=1200",
      )
      .add(
        lid,
        {
          duration: 500,
          ease: "inOut",
          translateZ: "-20px",
        },
        "lidDown+=375",
      )
      .add(
        lid,
        {
          duration: 1000,
          ease: "outBack(8)",
          translateY: "-80px",
        },
        "lidDown+=200",
      )
      .label("lidUp")
      .add(
        lid,
        {
          delay: 0,
          duration: 600,
          ease: "inExpo",
          translateY: "300px",
          scale: "0%",
          opacity: "0",
        },
        "lidDown+=800",
      )
      .label("lidOut")
      .set(note, { translateZ: "60px" })
      .label("post")
      .add({ duration: 500 })
      .call(() => playSound("openGiftEnd"))
      .add(container, {
        filter: ["blur(20px)", "blur(0px)"],
        duration: 500,
        ease: "linear",
      })
      .call(() => playSound("bgMusic", { fadeDuration: 1000, loop: true }), "<<+=2500");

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
        className="gift-modal giftOpened"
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
            <GiftBox
              color={bgColor}
              giftRef={giftRef}
              baseRef={baseRef}
              lidRef={lidRef}
              label={1}
              maxWidth="30rem"
            />
            <div ref={noteRef} className="note">
              <div ref={containerRef} className="container">
                <img src={`/img/${data.imgUrl}`} alt="" />
                <h4>{data.title}</h4>
                <p>{data.desc}</p>
              </div>
            </div>
            {/* <span>{label}</span> */}
          </div>
        </section>
        <div ref={controlsRef} className={`controls ${currentState != State.LOCKED && "hidden"}`}>
          <div className="input-container">
            <input placeholder="000" ref={codeRef} type="text" maxLength={3} />
            <div className="items">
              <div className="box"></div>
              <div className="box"></div>
              <div className="box"></div>
            </div>
          </div>
          <button onClick={handleUnlockBtn} type="button">
            Desbloquear
          </button>
        </div>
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
