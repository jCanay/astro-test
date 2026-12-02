import { useEffect, useRef, useState } from "react";
import styles from "./css/muteCheckbox.module.css";
import { isMuted, muteSound, unmuteSound } from "../lib/sounds";

interface Props {
  onClick?(detail: { checked: boolean }): object;
}

export default function MuteCheckbox(props: Props) {
  const ref = useRef<HTMLButtonElement>(null);
  const [checked, setChecked] = useState(false);

  useEffect(() => {
    const checkStorage = () => {
      // Retrieve item from storage
      const json = localStorage.getItem("bgMusicMuted");
      if (json == null) return;

      const value = JSON.parse(json);

      // Sync music with saved value
      toggleMute(value);
      setChecked(value);
    };

    checkStorage();
  }, []);

  const toggleMute = (muted: boolean) => {
    // Check if audio is synced.
    if (muted) muteSound("bgMusic");
    else unmuteSound("bgMusic");
  };

  const handleClick = () => {
    const current = isMuted("bgMusic");
    const newValue = !current;

    // Mute/Unmute sound
    toggleMute(newValue);

    // Change stored value
    localStorage.setItem("bgMusicMuted", JSON.stringify(newValue));

    // Callback
    props.onClick?.({ checked: newValue });

    // Set component state
    setChecked(newValue);
  };

  return (
    <button className={styles.btnWhite} onClick={handleClick} ref={ref}>
      {!checked ? (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z" />
          <path d="M16 9a5 5 0 0 1 0 6" />
          <path d="M19.364 18.364a9 9 0 0 0 0-12.728" />
        </svg>
      ) : (
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="24"
          height="24"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M16 9a5 5 0 0 1 .95 2.293" />
          <path d="M19.364 5.636a9 9 0 0 1 1.889 9.96" />
          <path d="m2 2 20 20" />
          <path d="m7 7-.587.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298V11" />
          <path d="M9.828 4.172A.686.686 0 0 1 11 4.657v.686" />
        </svg>
      )}
    </button>
  );
}
