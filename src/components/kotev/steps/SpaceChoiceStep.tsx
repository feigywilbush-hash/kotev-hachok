import { useEffect, useRef, useState, type ReactNode } from "react";

import { Check, X } from "lucide-react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { playFail, playSuccess } from "../games/driveSounds";
import { DeskShareGame, type DeskRound } from "./DeskShareGame";
import { NavButton } from "./QuizStep";
import { TouchGame, type TouchRound } from "./TouchGame";
import { LawTitle, NextStepButton, ReplayIconButton } from "./StepParts";

/*
 * "משחק ותרגול" step of the personal-space law (Figma "משחק ותרגול חוק 4"): two pictures side by side,
 * and the player taps the one where the children keep a proper personal space. A right pick gets a
 * green ring, a check, confetti and a success sound; a wrong one shakes and shows a hint. "לשאלה הבאה"
 * moves to the next question (a right pick also moves on by itself), from the second question a round
 * "previous" arrow goes back; the last one has a round replay icon and the yellow "התקדם לשלב הבא" button.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (u = px / 19.2 from the 1920px Figma frame).
 * Mobile stacks: title → instruction → pictures → buttons.
 * An optional question ("desk") is the shared-desk drag game (DeskShareGame) instead of two pictures,
 * and optional touch questions after it (TouchGame): pleasant or not, and who the touch fits.
 */

type Picture = { src: string; alt: string };

export type SpaceRound = {
  /** The two pictures, in the order they are shown (right, then left). */
  options: [Picture, Picture];
  /** Index of the picture with the proper personal space. */
  correct: 0 | 1;
  /** Shown when the other picture is picked. */
  hint: string;
  /** Shown when the round is solved. */
  praise: string;
};

type SpaceChoiceStepProps = {
  lawNumber: number;
  title: string;
  instruction: ReactNode;
  rounds: SpaceRound[];
  /** An extra last question: put your things on your own half of a shared desk. */
  desk?: DeskRound;
  /** Touch questions after the desk: pleasant or not, and who each touch fits. */
  touch?: TouchRound[];
  step: number;
  totalSteps: number;
  onNext?: () => void;
  onSolve?: (round: number) => void;
};

/** The pictures' rounded corners: 52px on the 489×524 picture, as a share of its width and height. */
const PICTURE_RADIUS = `${(52 / 489) * 100}% / ${(52 / 524) * 100}%`;

export function SpaceChoiceStep({ lawNumber, title, instruction, rounds, desk, touch = [], step, totalSteps, onNext, onSolve }: SpaceChoiceStepProps) {
  const [round, setRound] = useState(0);
  // Questions answered so far: going back to one shows it answered, and "next" waits for an answer.
  const [done, setDone] = useState<Set<number>>(() => new Set());
  const [hint, setHint] = useState<string | null>(null);
  const [shaking, setShaking] = useState<number | null>(null);
  const [wrong, setWrong] = useState<number | null>(null);
  // The round just answered right, so it moves on by itself (not when coming back to an answered one).
  const [justSolved, setJustSolved] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLButtonElement | null)[]>([]);

  const deskCount = desk ? 1 : 0;
  const total = rounds.length + deskCount + touch.length;
  const isDesk = !!desk && round === rounds.length;
  const touchRound = round >= rounds.length + deskCount ? touch[round - rounds.length - deskCount] : undefined;
  const current = rounds[Math.min(round, rounds.length - 1)];
  const last = round === total - 1;
  const solved = done.has(round);

  const choose = (i: number) => {
    if (solved || isDesk || touchRound) return;
    if (i === current.correct) {
      setDone((d) => new Set(d).add(round));
      setJustSolved(round);
      setHint(null);
      setWrong(null);
      playSuccess();
      const r = cardRefs.current[i]?.getBoundingClientRect();
      if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      onSolve?.(round);
    } else {
      playFail();
      setShaking(i);
      setWrong(i);
      setHint(current.hint);
    }
  };

  const goRound = (to: number) => {
    setHint(null);
    setShaking(null);
    setWrong(null);
    setJustSolved(null);
    setRound(to);
  };

  // A right pick moves on to the next question by itself, after the praise and confetti have shown.
  useEffect(() => {
    if (justSolved === null || justSolved !== round || last) return;
    const t = window.setTimeout(() => {
      setJustSolved(null);
      goRound(round + 1);
    }, 2200);
    return () => window.clearTimeout(t);
  }, [justSolved, round, last]);

  useEffect(() => {
    if (shaking === null) return;
    const t = window.setTimeout(() => setShaking(null), 450);
    return () => window.clearTimeout(t);
  }, [shaking]);

  return (
    <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-center lg:gap-[calc(var(--u)*3)] lg:py-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw]">
      {/* Text column (right on desktop): the law's title, the explanation and feedback at the top, the
          buttons at the bottom, so the two pictures on the left can take the whole height of the step */}
      <div className="contents lg:flex lg:w-[calc(var(--u)*22.813)] lg:shrink-0 lg:flex-col lg:self-stretch">
        <LawTitle lawNumber={lawNumber} title={title} className="order-1" />
        <div className="order-2 flex flex-col gap-3 text-right lg:mt-[calc(var(--u)*1.25)] lg:gap-[calc(var(--u)*0.8)]">
          <p className="text-[17px] leading-normal motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] md:text-[20px] lg:text-[calc(var(--u)*1.042)]">
            {touchRound ? touchRound.instruction : isDesk ? desk.instruction : instruction}
          </p>
          {touchRound && (
            <p className="text-[17px] font-bold leading-normal motion-safe:animate-fade-up motion-safe:[animation-delay:160ms] md:text-[20px] lg:text-[calc(var(--u)*1.042)]">
              <span className="text-primary">חשוב!</span> גם אם נעים לי, אני צריך לבדוק שנעים לאחר <span aria-hidden="true">❤️</span>
            </p>
          )}
          <p
            role="status"
            key={`${round}-${solved}-${hint}`}
            className={cn(
              "min-h-[1.5em] text-[18px] font-bold leading-snug max-md:empty:hidden motion-safe:animate-fade-up md:text-[22px] lg:text-[calc(var(--u)*1.146)]",
              solved ? "text-primary" : "text-alert",
            )}
          >
            {solved ? (
              <>
                <span aria-hidden="true">🎉 </span>
                {touchRound ? touchRound.praise : isDesk ? desk.praise : current.praise}
              </>
            ) : (
              hint
            )}
          </p>
        </div>
        {/* One row, as in law 2's pyramid: from the second question a round "previous" arrow (on the last
            question a round "play again" icon instead), then "next question", or the next step on the last one */}
        <div className="order-5 flex items-center gap-3 md:gap-[14px] lg:mt-auto lg:gap-[calc(var(--u)*0.729)]">
          {last ? (
            <ReplayIconButton
              onClick={() => {
                setDone(new Set());
                goRound(0);
              }}
            />
          ) : (
            round > 0 && (
              <NavButton tone="back" onClick={() => goRound(round - 1)}>
                לשאלה הקודמת
              </NavButton>
            )
          )}
          {last ? (
            <NextStepButton step={step} totalSteps={totalSteps} onNext={onNext} className="min-w-0 flex-1" />
          ) : (
            <NavButton tone="next" onClick={() => goRound(round + 1)} className="min-w-0 flex-1 md:max-w-none lg:w-auto">
              לשאלה הבאה
            </NavButton>
          )}
        </div>
      </div>

      {/* Game column (left on desktop): the two pictures, as tall as the step allows */}
      <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:justify-end">
        {touchRound ? (
          <div key={`touch-${round}`} className="order-3 lg:w-full">
            <TouchGame
              round={touchRound}
              solved={solved}
              onHint={setHint}
              onSolve={() => {
                setDone((d) => new Set(d).add(round));
                setHint(null);
                onSolve?.(round);
              }}
            />
          </div>
        ) : isDesk ? (
          <div key="desk" className="order-3">
            <DeskShareGame
              round={desk}
              solved={solved}
              onHint={setHint}
              onSolve={() => {
                setDone((d) => new Set(d).add(round));
                setHint(null);
                onSolve?.(round);
              }}
            />
          </div>
        ) : (
        <div key={`pictures-${round}`} className="order-3 grid grid-cols-2 gap-3 motion-safe:animate-fade-in-scale md:gap-6 lg:w-full lg:max-w-[calc(var(--u)*69.2)] lg:gap-[calc(var(--u)*2)]">
          {current.options.map((o, i) => {
            const right = solved && i === current.correct;
            const dim = solved && i !== current.correct;
            return (
              <button
                key={i}
                ref={(el) => {
                  cardRefs.current[i] = el;
                }}
                type="button"
                aria-label={o.alt}
                aria-pressed={right}
                disabled={solved}
                onClick={() => choose(i)}
                // The radius is the pictures' own rounded corners (52px on the 489×524 picture), so the frame follows them exactly.
                style={{ borderRadius: PICTURE_RADIUS }}
                className={cn(
                  "group relative aspect-[489/524] overflow-hidden transition-[transform,box-shadow] duration-300 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring",
                  !solved && "cursor-pointer hover:-translate-y-1 hover:shadow-[0_14px_32px_hsl(var(--mist)/0.7)]",
                  shaking === i && "motion-safe:animate-shake",
                )}
              >
                <img src={o.src} alt="" draggable={false} className={cn("absolute inset-0 size-full object-cover transition-[opacity,filter] duration-300", dim && "opacity-45 grayscale-[40%]")} />
                {/* The frame: drawn inside the picture's edge with the same rounded corners; coral on the right one, red on a wrong pick */}
                {(right || (wrong === i && !solved)) && (
                  <span
                    aria-hidden="true"
                    style={{ borderRadius: PICTURE_RADIUS }}
                    className={cn(
                      "pointer-events-none absolute inset-0 border-4 motion-safe:animate-fade-in-scale md:border-[5px] lg:border-[calc(var(--u)*0.31)]",
                      right ? "border-primary" : "border-alert/70",
                    )}
                  />
                )}
                {/* Checklist circle at the top of the picture, like the quiz answers: empty until picked, a coral check on the right one, a red x on a wrong pick */}
                <span
                  aria-hidden="true"
                  className="absolute left-1/2 top-3 flex size-9 max-md:hidden -translate-x-1/2 items-center justify-center rounded-full bg-card shadow-[0_4px_12px_hsl(var(--mist)/0.8)] md:top-5 md:size-12 lg:top-[calc(var(--u)*1.25)] lg:size-[calc(var(--u)*2.76)]"
                >
                  {right && <Check strokeWidth={3} className="size-5 text-primary motion-safe:animate-fade-in-scale md:size-6 lg:size-[calc(var(--u)*1.25)]" />}
                  {wrong === i && !solved && <X strokeWidth={3} className="size-5 text-alert motion-safe:animate-fade-in-scale md:size-6 lg:size-[calc(var(--u)*1.25)]" />}
                </span>
              </button>
            );
          })}
        </div>
        )}
      </div>
    </div>
  );
}
