/*
 * Where the child is on the road: the last law and step they opened, and the laws they reached the end of.
 * Kept in the browser (localStorage) until there are real accounts.
 */

export type Progress = {
  /** Law number (1-based) of the last step opened. */
  lesson: number;
  /** Step index (0-based) of the last step opened. */
  step: number;
  /** Law numbers whose last step ("יישום בבית") was reached. */
  done: number[];
};

const STORAGE_KEY = "kotev-progress-v1";
const LAST_STEP = 4;

export function loadProgress(): Progress {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw) as Partial<Progress>;
      return { lesson: p.lesson ?? 1, step: p.step ?? 0, done: Array.isArray(p.done) ? p.done : [] };
    }
  } catch {
    // Storage blocked: start from the beginning.
  }
  return { lesson: 1, step: 0, done: [] };
}

/** Remember the step the child is on; reaching the last step marks the law as done. */
export function saveVisit(lesson: number, step: number) {
  const p = loadProgress();
  const done = step >= LAST_STEP && !p.done.includes(lesson) ? [...p.done, lesson] : p.done;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ lesson, step, done }));
  } catch {
    // Private mode: progress lasts until the page is closed.
  }
}

/* ---------- snails ---------- */

const SNAILS_KEY = "kotev-snails-v1";

/** The snail successes already counted (each key once), so points last after the page is closed. */
export function loadEarned(): string[] {
  try {
    const raw = window.localStorage.getItem(SNAILS_KEY);
    const keys = raw ? (JSON.parse(raw) as unknown) : [];
    return Array.isArray(keys) ? keys.filter((k): k is string => typeof k === "string") : [];
  } catch {
    return [];
  }
}

export function saveEarned(keys: string[]) {
  try {
    window.localStorage.setItem(SNAILS_KEY, JSON.stringify(keys));
  } catch {
    // Storage blocked: points last until the page is closed.
  }
}

/* ---------- this week's challenge at home ---------- */

const CHALLENGE_KEY = "kotev-challenge-v1";

/** Sunday of this week as yyyy-mm-dd: the challenge's days restart every week. */
export function weekKey(now = new Date()) {
  const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - now.getDay());
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

/** Days (0 = Sunday) ticked this week for a law's challenge. */
export function loadChallengeDays(lesson: number, week = weekKey()): number[] {
  try {
    const all = JSON.parse(window.localStorage.getItem(CHALLENGE_KEY) ?? "{}") as Record<string, number[]>;
    return all[`${week}/${lesson}`] ?? [];
  } catch {
    return [];
  }
}

export function saveChallengeDays(lesson: number, days: number[], week = weekKey()) {
  try {
    const all = JSON.parse(window.localStorage.getItem(CHALLENGE_KEY) ?? "{}") as Record<string, number[]>;
    all[`${week}/${lesson}`] = days;
    window.localStorage.setItem(CHALLENGE_KEY, JSON.stringify(all));
  } catch {
    // Storage blocked.
  }
}
