const REWARDS_TIME_ZONE = "Europe/Madrid";

export interface Reward {
  id: number;
  date: string;
  state: string;
}

export function getRewardUnlockTime(date: string): number {
  if (/(?:Z|[+-]\d{2}:?\d{2})$/i.test(date)) {
    const timestamp = Date.parse(date);

    if (Number.isNaN(timestamp)) {
      throw new Error("La fecha del premio no es válida");
    }

    return timestamp;
  }

  if (!/^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}(?::\d{2})?)?$/.test(date)) {
    throw new Error("La fecha del premio no tiene un formato válido");
  }

  return getMadridDateTime(date).getTime();
}

export function getCurrentCampaignDay(rewards: Reward[]): number {
  const now = Date.now();

  return rewards.filter((reward) => getRewardUnlockTime(reward.date) <= now).length;
}

export function getUnlockedRewards<T extends Reward>(rewards: T[]): T[] {
  const now = Date.now();

  return rewards.filter((reward) => getRewardUnlockTime(reward.date) <= now);
}

function getMadridDateTime(date: string): Date {
  const dateTime = date.includes("T") ? date : `${date}T00:00:00`;
  const target = new Date(`${dateTime}Z`);

  const formatter = new Intl.DateTimeFormat("en-GB", {
    timeZone: REWARDS_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  });

  const getOffset = (instant: Date): number => {
    const parts = formatter.formatToParts(instant);
    const values = Object.fromEntries(parts.map((part) => [part.type, part.value]));

    const madridAsUtc = Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day),
      Number(values.hour),
      Number(values.minute),
      Number(values.second),
    );

    return madridAsUtc - instant.getTime();
  };

  const initialOffset = getOffset(target);
  let result = target.getTime() - initialOffset;
  const correctedOffset = getOffset(new Date(result));

  if (correctedOffset !== initialOffset) {
    result = target.getTime() - correctedOffset;
  }

  return new Date(result);
}

export function getNextUnlockTime(rewards: Reward[]): number | null {
  const now = Date.now();
  const nextUnlockTime = rewards
    .filter((reward) => reward.state === "WAITING")
    .map((reward) => getRewardUnlockTime(reward.date))
    .filter((unlockTime) => unlockTime > now)
    .sort((first, second) => first - second)[0];

  return nextUnlockTime ?? null;
}

export interface Countdown {
  hours: number;
  minutes: number;
  seconds: number;
}

export function getCountdown(targetTime: number): Countdown {
  const remainingMilliseconds = Math.max(0, targetTime - Date.now());
  const totalSeconds = Math.floor(remainingMilliseconds / 1000);

  return {
    hours: Math.floor(totalSeconds / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
  };
}

export function getNextRewardCountdown(rewards: Reward[]): Countdown | null {
  const nextUnlockTime = getNextUnlockTime(rewards);

  if (nextUnlockTime === null) {
    return null;
  }

  return getCountdown(nextUnlockTime);
}
