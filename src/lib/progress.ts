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

/* ---------- which laws are open to this child ---------- */

const DAY = 86_400_000;

export type Access = {
  /** Laws 1..open are open. */
  open: number;
  /** Days until the next law opens (null when not signed up, or when all are open). */
  nextInDays: number | null;
  signedUp: boolean;
};

/**
 * Law 1 is open to everyone, to try the site before paying. Signing up opens law 2, and from then on
 * one more law opens every week, counted from the child's own sign-up day (not a shared calendar).
 */
export function accessFor(signedUpAt: number | null, total: number, now = Date.now()): Access {
  if (signedUpAt == null) return { open: 1, nextInDays: null, signedUp: false };
  const days = Math.max(0, Math.floor((now - signedUpAt) / DAY));
  const open = Math.min(total, 2 + Math.floor(days / 7));
  return { open, nextInDays: open >= total ? null : 7 - (days % 7), signedUp: true };
}

/* ---------- bought access or not ---------- */

const MEMBER_KEY = "kotev-member-v1";

/** Whether this browser has bought access (until real accounts and payments, a demo flag). */
export function loadMember(): boolean {
  try {
    return window.localStorage.getItem(MEMBER_KEY) === "1";
  } catch {
    return false;
  }
}

export function saveMember(member: boolean) {
  try {
    if (member) window.localStorage.setItem(MEMBER_KEY, "1");
    else window.localStorage.removeItem(MEMBER_KEY);
  } catch {
    // Storage blocked.
  }
}

/* ---------- surprises opened ---------- */

const SURPRISE_KEY = "kotev-surprises-v1";

/** Laws whose end-of-law surprise card was already scratched. */
export function loadOpenedSurprises(): number[] {
  try {
    const v = JSON.parse(window.localStorage.getItem(SURPRISE_KEY) ?? "[]") as unknown;
    return Array.isArray(v) ? v.filter((n): n is number => typeof n === "number") : [];
  } catch {
    return [];
  }
}

export function saveOpenedSurprise(lesson: number) {
  const all = loadOpenedSurprises();
  if (all.includes(lesson)) return;
  try {
    window.localStorage.setItem(SURPRISE_KEY, JSON.stringify([...all, lesson]));
  } catch {
    // Storage blocked.
  }
}
