import { useEffect, useRef, useState } from "react";

import { Check, ShieldAlert, X } from "lucide-react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { playFail, playSuccess } from "../games/driveSounds";
import { softCard, softShadow } from "./StepParts";

/*
 * A touch question of the personal-space law (awareness of the other): a picture of one kind of touch
 * (a hug, a handshake, a push...). First the player says if the touch is pleasant or not, then marks,
 * for each person on a list, if this touch fits him ("מתאים") or not ("לא מתאים"). Marking "fits" on
 * someone it does not fit opens a red "מוגנות" (child-safety) warning; marking "does not fit" on someone
 * it fits shows a gentle hint. When every person is marked right: confetti and success.
 * Under the question a box reminds: even when it is pleasant for me, I check that it is pleasant for the other.
 * Desktop: the panel is on the right of the picture; mobile: under it.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (u = px / 19.2 from the 1920px frame).
 */

export type TouchPerson = {
  name: string;
  /** Whether this touch fits this person. */
  fits: boolean;
  /** The safety warning when "fits" is marked on a person it does not fit (else the round's warning). */
  warning?: string;
};

export type TouchRound = {
  /** The touch's name, e.g. "חיבוק". */
  name: string;
  instruction: string;
  image: { src: string; alt: string };
  pleasant: boolean;
  /** Shown when the wrong pleasant / not pleasant answer is picked. */
  pleasantHint: string;
  people: TouchPerson[];
  /** The default safety warning. */
  warning: string;
  praise: string;
};

type Mark = boolean | undefined;

type TouchGameProps = {
  round: TouchRound;
  solved: boolean;
  onHint: (hint: string | null) => void;
  onSolve: () => void;
};

export function TouchGame({ round, solved, onHint, onSolve }: TouchGameProps) {
  const answered = () => (solved ? round.people.map((p) => p.fits) : round.people.map(() => undefined));
  const [pleasant, setPleasant] = useState<boolean | null>(solved ? round.pleasant : null);
  const [marks, setMarks] = useState<Mark[]>(answered);
  const [shaking, setShaking] = useState<string | null>(null);
  const [warning, setWarning] = useState<string | null>(null);
  const panelRef = useRef<HTMLDivElement>(null);

  // "Play again" clears the question.
  useEffect(() => {
    if (solved) return;
    setPleasant(null);
    setMarks(round.people.map(() => undefined));
    setWarning(null);
  }, [solved]);

  useEffect(() => {
    if (!shaking) return;
    const t = window.setTimeout(() => setShaking(null), 450);
    return () => window.clearTimeout(t);
  }, [shaking]);

  const pleasantRight = pleasant === round.pleasant;

  const pickPleasant = (value: boolean) => {
    if (pleasantRight) return;
    if (value === round.pleasant) {
      setPleasant(value);
      onHint(null);
      playSuccess();
    } else {
      playFail();
      setShaking(value ? "p-yes" : "p-no");
      onHint(round.pleasantHint);
    }
  };

  const mark = (i: number, value: boolean) => {
    if (solved || marks[i] !== undefined) return;
    const person = round.people[i];
    if (value !== person.fits) {
      playFail();
      setShaking(`${i}-${value}`);
      if (value) {
        setWarning(person.warning ?? round.warning);
        onHint(null);
      } else {
        onHint(`דווקא עם ${person.name} זה מתאים. נסה שוב!`);
      }
      return;
    }
    const next = [...marks];
    next[i] = value;
    setMarks(next);
    onHint(null);
    if (round.people.every((p, j) => next[j] === p.fits)) {
      playSuccess();
      const r = panelRef.current?.getBoundingClientRect();
      if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      onSolve();
    }
  };

  return (
    <div className="flex flex-col gap-4 md:gap-6 lg:gap-[calc(var(--u)*1.1)]">
      <div className="flex flex-col gap-4 md:gap-6 lg:flex-row-reverse lg:items-stretch lg:gap-[calc(var(--u)*1.2)]">
        {/* The touch's picture */}
        <div className="relative aspect-square w-full overflow-hidden rounded-[28px] motion-safe:animate-fade-in-scale md:rounded-[40px] lg:h-[calc(var(--u)*31)] lg:w-auto lg:rounded-[calc(var(--u)*2.7)]">
          <img src={round.image.src} alt={round.image.alt} draggable={false} className="absolute inset-0 size-full select-none object-cover" />
          <span className="absolute right-3 top-3 rounded-full bg-card/95 px-4 py-1.5 text-[17px] font-bold shadow-[0_4px_12px_hsl(var(--mist)/0.8)] md:right-5 md:top-5 md:text-[22px] lg:right-[calc(var(--u)*1.2)] lg:top-[calc(var(--u)*1.2)] lg:px-[calc(var(--u)*1.1)] lg:py-[calc(var(--u)*0.35)] lg:text-[calc(var(--u)*1.25)]">
            {round.name}
          </span>
        </div>

        {/* The panel: pleasant or not, then who it fits */}
        <div
          ref={panelRef}
          className={cn(
            "relative flex flex-col gap-4 rounded-[24px] bg-card p-4 text-right md:rounded-[32px] md:p-6 lg:w-[calc(var(--u)*30)] lg:gap-[calc(var(--u)*1.1)] lg:rounded-[calc(var(--u)*1.6)] lg:p-[calc(var(--u)*1.3)]",
            softCard,
            softShadow,
          )}
        >
          <div className="flex flex-col gap-2.5 lg:gap-[calc(var(--u)*0.6)]">
            <p className="text-[16px] font-bold md:text-[19px] lg:text-[calc(var(--u)*1.15)]"><span className="ml-2 inline-flex size-6 items-center justify-center rounded-full bg-primary align-middle text-[14px] text-primary-foreground lg:ml-[calc(var(--u)*0.5)] lg:size-[calc(var(--u)*1.4)] lg:text-[calc(var(--u)*0.8)]">1</span>המגע הזה הוא:</p>
            <div className="grid grid-cols-2 gap-2.5 lg:gap-[calc(var(--u)*0.6)]">
              {[true, false].map((value) => {
                const chosen = pleasantRight && pleasant === value;
                return (
                  <button
                    key={String(value)}
                    type="button"
                    onClick={() => pickPleasant(value)}
                    disabled={pleasantRight}
                    className={cn(
                      "rounded-full border-2 px-3 py-2 text-[16px] font-bold transition-[transform,background-color,border-color] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring md:text-[19px] lg:border-[calc(var(--u)*0.12)] lg:py-[calc(var(--u)*0.6)] lg:text-[calc(var(--u)*1.15)]",
                      chosen ? "border-primary bg-primary text-primary-foreground" : "border-mist/60 bg-background",
                      !pleasantRight && "hover:-translate-y-0.5 hover:border-primary/60",
                      pleasantRight && !chosen && "opacity-45",
                      shaking === (value ? "p-yes" : "p-no") && "motion-safe:animate-shake",
                    )}
                  >
                    {value ? "נעים 🙂" : "לא נעים 🙁"}
                  </button>
                );
              })}
            </div>
          </div>

          <div className={cn("flex flex-1 flex-col gap-2.5 transition-opacity duration-300 lg:gap-[calc(var(--u)*0.55)]", !pleasantRight && "pointer-events-none opacity-35")} aria-disabled={!pleasantRight}>
            <p className="text-[16px] font-bold md:text-[19px] lg:text-[calc(var(--u)*1.15)]"><span className="ml-2 inline-flex size-6 items-center justify-center rounded-full bg-primary align-middle text-[14px] text-primary-foreground lg:ml-[calc(var(--u)*0.5)] lg:size-[calc(var(--u)*1.4)] lg:text-[calc(var(--u)*0.8)]">2</span>עם מי זה מתאים? סמן ליד כל אחד</p>
            <ul className="flex flex-1 flex-col justify-between gap-2 lg:gap-[calc(var(--u)*0.45)]">
              {round.people.map((p, i) => {
                const m = marks[i];
                return (
                  <li key={p.name} className="flex items-center justify-between gap-2 rounded-2xl bg-background px-3 py-2 lg:flex-1 lg:rounded-[calc(var(--u)*0.9)] lg:px-[calc(var(--u)*1)] lg:py-[calc(var(--u)*0.4)]">
                    <span className="text-[16px] font-bold md:text-[18px] lg:text-[calc(var(--u)*1.1)]">{p.name}</span>
                    <span className="flex gap-1.5 lg:gap-[calc(var(--u)*0.4)]">
                      {[true, false].map((value) => {
                        const on = m === value;
                        return (
                          <button
                            key={String(value)}
                            type="button"
                            disabled={!pleasantRight || m !== undefined}
                            onClick={() => mark(i, value)}
                            aria-pressed={on}
                            aria-label={`${p.name}: ${value ? "מתאים" : "לא מתאים"}`}
                            className={cn(
                              "flex items-center gap-1 rounded-full border-2 px-2.5 py-1 text-[14px] font-bold transition-[transform,background-color,border-color,opacity] duration-200 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring md:text-[16px] lg:gap-[calc(var(--u)*0.25)] lg:border-[calc(var(--u)*0.1)] lg:px-[calc(var(--u)*0.8)] lg:py-[calc(var(--u)*0.35)] lg:text-[calc(var(--u)*0.94)]",
                              on && value && "border-primary bg-primary text-primary-foreground",
                              on && !value && "border-foreground/70 bg-foreground/80 text-background",
                              !on && "border-mist/60 bg-card",
                              m === undefined && pleasantRight && "hover:-translate-y-0.5 hover:border-primary/60",
                              m !== undefined && !on && "opacity-35",
                              shaking === `${i}-${value}` && "motion-safe:animate-shake",
                            )}
                          >
                            {value ? <Check strokeWidth={3} className="size-4 lg:size-[calc(var(--u)*0.85)]" /> : <X strokeWidth={3} className="size-4 lg:size-[calc(var(--u)*0.85)]" />}
                            {value ? "מתאים" : "לא מתאים"}
                          </button>
                        );
                      })}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* The safety warning, over the panel */}
          {warning && (
            <div
              role="alertdialog"
              aria-label="מוגנות"
              className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-3 rounded-[inherit] bg-card/95 p-5 text-center backdrop-blur-sm motion-safe:animate-fade-in-scale lg:gap-[calc(var(--u)*0.9)] lg:p-[calc(var(--u)*1.6)]"
            >
              <span className="flex size-14 items-center justify-center rounded-full bg-alert/15 lg:size-[calc(var(--u)*3.6)]">
                <ShieldAlert className="size-8 text-alert lg:size-[calc(var(--u)*2)]" />
              </span>
              <p className="text-[22px] font-bold text-alert md:text-[26px] lg:text-[calc(var(--u)*1.5)]">זהירות! מוגנות</p>
              <p className="text-[16px] leading-snug md:text-[19px] lg:text-[calc(var(--u)*1.04)]">{warning}</p>
              <button
                type="button"
                autoFocus
                onClick={() => setWarning(null)}
                className="mt-1 rounded-full bg-alert px-6 py-2 text-[16px] font-bold text-white transition-[filter,transform] hover:brightness-105 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring active:scale-[0.97] md:text-[18px] lg:px-[calc(var(--u)*1.6)] lg:py-[calc(var(--u)*0.5)] lg:text-[calc(var(--u)*1)]"
              >
                הבנתי, אנסה שוב
              </button>
            </div>
          )}
        </div>
      </div>

      {/* The reminder box under the question */}
      <p className="rounded-[20px] border-2 border-dashed border-primary/50 bg-primary/10 px-4 py-3 text-center text-[17px] font-bold md:text-[20px] lg:rounded-[calc(var(--u)*1.2)] lg:border-[calc(var(--u)*0.12)] lg:px-[calc(var(--u)*1.2)] lg:py-[calc(var(--u)*0.8)] lg:text-[calc(var(--u)*1.15)]">
        גם אם נעים לי, אני צריך לבדוק שנעים לאחר <span aria-hidden="true">❤️</span>
      </p>
    </div>
  );
}
