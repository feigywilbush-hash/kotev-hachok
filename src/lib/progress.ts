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
