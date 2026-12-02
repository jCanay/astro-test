const audioCache: Record<string, HTMLAudioElement> = {};
const activeFades: Record<string, number> = {};

const SOUND_PATHS = {
  bgMusic: "/audio/snoopy-jazz-music.ogg",
  locked: "/audio/locked.mp3",
  openGift: "/audio/zelda-chest-open-short.ogg",
  openGiftEnd: "/audio/zelda-chest-open-end.ogg",
} as const;

type SoundName = keyof typeof SOUND_PATHS;

interface PlaySoundOptions {
  volume?: number;
  loop?: boolean;
  reset?: boolean;
  fadeDuration?: number;
}

interface PauseSoundOptions {
  fadeDuration?: number;
}

export function playSound(name: SoundName, options?: PlaySoundOptions) {
  if (typeof window === "undefined") return;

  cancelFade(name);

  const targetVolume = options?.volume ?? 0.5;
  const audio = getSound(name);

  audio.loop = options?.loop ?? false;
  if (options?.reset) audio.currentTime = 0;

  // Solo ejecutamos fadeIn si realmente se pasó fadeDuration
  if (options?.fadeDuration) {
    fadeInSound(name, targetVolume, options.fadeDuration);
    return;
  }

  audio.volume = targetVolume;
  audio.play().catch(() => {
    console.log(`No se ha podido reproducir el audio ${audio.currentSrc}`);
  });
}

export function isPlaying(name: SoundName) {
  const audio = getSound(name);

  return !audio.paused && !audio.ended && audio.currentTime > 0;
}

export function isMuted(name: SoundName) {
  return getSound(name).muted;
}

export function muteSound(name: SoundName) {
  getSound(name).muted = true;
}

export function unmuteSound(name: SoundName) {
  getSound(name).muted = false;
}

export function pauseSound(name: SoundName, options?: PauseSoundOptions) {
  if (typeof window === "undefined") return;

  cancelFade(name);

  // Solo ejecutamos fadeOut si realmente se pasó fadeDuration
  if (options?.fadeDuration) {
    fadeOutSound(name, options.fadeDuration);
    return;
  }

  getSound(name).pause();
}

function fadeOutSound(name: SoundName, duration = 1000): Promise<void> {
  return new Promise((resolve) => {
    const audio = getSound(name);
    if (audio.paused) {
      resolve();
      return;
    }

    const startVolume = audio.volume;
    const startTime = performance.now();

    const step = (currentTime: number) => {
      const progress = Math.min(Math.max((currentTime - startTime) / duration, 0), 1);
      audio.volume = startVolume * (1 - progress);

      if (progress < 1) {
        activeFades[name] = requestAnimationFrame(step);
      } else {
        audio.pause();
        delete activeFades[name];
        resolve();
      }
    };

    activeFades[name] = requestAnimationFrame(step);
  });
}

function fadeInSound(name: SoundName, targetVolume = 0.5, duration = 1000): Promise<void> {
  return new Promise((resolve) => {
    const audio = getSound(name);

    const startVolume = audio.paused ? 0 : audio.volume;
    audio.volume = startVolume;

    if (audio.paused) {
      audio.play().catch(() => {
        console.log(`No se ha podido reproducir el audio ${audio.currentSrc}`);
      });
    }

    const startTime = performance.now();

    const step = (currentTime: number) => {
      // Math.max(..., 0) evita que el progreso sea negativo en el primer frame
      const progress = Math.min(Math.max((currentTime - startTime) / duration, 0), 1);
      audio.volume = startVolume + (targetVolume - startVolume) * progress;

      if (progress < 1) {
        activeFades[name] = requestAnimationFrame(step);
      } else {
        delete activeFades[name];
        resolve();
      }
    };

    activeFades[name] = requestAnimationFrame(step);
  });
}

function getSound(name: SoundName): HTMLAudioElement {
  if (!audioCache[name]) {
    audioCache[name] = new Audio(SOUND_PATHS[name]);
  }
  return audioCache[name];
}

function cancelFade(name: SoundName) {
  if (activeFades[name]) {
    cancelAnimationFrame(activeFades[name]);
    delete activeFades[name];
  }
}
