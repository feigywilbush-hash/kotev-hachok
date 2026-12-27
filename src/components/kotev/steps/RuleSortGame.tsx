import { useEffect, useRef, useState, type ReactNode } from "react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { playFail, playSuccess } from "../games/driveSounds";
import { NavButton } from "./QuizStep";
import { LawTitle, NextStepButton, softCard, softShadow } from "./StepParts";

/*
 * The last question of the hierarchy law's "משחק ותרגול" step, after the pyramid rounds: sentences
 * a child might say or think, in white rectangles beside the law's title, and two big boxes,
 * "לזרום עם הכללים" and "ללכת עם הרצון שלי". The player drags each sentence (or taps it, then taps a
 * box) into the box it belongs to. A right drop keeps it in the box; a wrong one shakes it back to
 * the tray and opens a popup with that sentence's hint. When every sentence is in place: confetti
 * and a success sound. Desktop: title, text and sentences on the right; the boxes, with the buttons under them, on the left.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (u = px / 19.2 from the 1920px frame).
 * Mobile stacks: title → instruction → sentences → boxes → buttons.
 */

export type SortBin = { id: string; label: string; emoji: string };

export type SortStatement = {
  id: string;
  text: string;
  /** The id of the box it belongs in. */
  bin: string;
  /** Shown when it is put in the other box. */
  hint: string;
};

export type SortRound = {
  instruction: ReactNode;
  /** Two boxes: the first is drawn on the right. */
  bins: [SortBin, SortBin];
  statements: SortStatement[];
  praise: string;
};

type RuleSortGameProps = {
  lawNumber: number;
  title: string;
  round: SortRound;
  /** Back to the previous question (the last pyramid round). */
  onBack: () => void;
  step: number;
  totalSteps: number;
  onNext?: () => void;
  onSolve?: () => void;
};

type Drag = { id: string; x0: number; y0: number; dx: number; dy: number; moved: boolean };

/** Colours of each box: the rules box in the site's light blue, the "what I want" box in soft coral. */
const BIN_TONES = [
  { box: "bg-answer border-progress-track", head: "text-foreground", ring: "ring-progress-track" },
  { box: "bg-primary/[0.07] border-primary/30", head: "text-primary", ring: "ring-primary/40" },
];

export function RuleSortGame({ lawNumber, title, round, onBack, step, totalSteps, onNext, onSolve }: RuleSortGameProps) {
  /** Statement id → box id, for the sentences already in a box. */
  const [placed, setPlaced] = useState<Record<string, string>>({});
  const [selected, setSelected] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [hint, setHint] = useState<{ id: number; text: string } | null>(null);
  const [shaking, setShaking] = useState<string | null>(null);
  const [hover, setHover] = useState<string | null>(null);
  const solved = round.statements.every((s) => placed[s.id] !== undefined);
  const binRefs = useRef<Record<string, HTMLDivElement | null>>({});
  const dragRef = useRef<Drag | null>(null);
  const boxesRef = useRef<HTMLDivElement>(null);

  const binAt = (x: number, y: number) => {
    for (const b of round.bins) {
      const r = binRefs.current[b.id]?.getBoundingClientRect();
      if (r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) return b.id;
    }
    return null;
  };

  const place = (id: string, bin: string) => {
    const s = round.statements.find((st) => st.id === id)!;
    setSelected(null);
    if (s.bin !== bin) {
      playFail();
      setShaking(id);
      setHint({ id: Date.now(), text: s.hint });
      return;
    }
    const next = { ...placed, [id]: bin };
    setPlaced(next);
    setHint(null);
    if (round.statements.every((st) => next[st.id] !== undefined)) {
      playSuccess();
      const r = boxesRef.current?.getBoundingClientRect();
      if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height * 0.4 });
      onSolve?.();
    }
  };

  useEffect(() => {
    if (!hint) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setHint(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [hint]);

  useEffect(() => {
    if (!shaking) return;
    const t = window.setTimeout(() => setShaking(null), 450);
    return () => window.clearTimeout(t);
  }, [shaking]);

  // The drag listeners live across renders, so they reach the latest state through this ref.
  const actions = useRef({ place, binAt });
  actions.current = { place, binAt };

  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = e.clientX - d.x0;
      const dy = e.clientY - d.y0;
      const next = { ...d, dx, dy, moved: d.moved || Math.hypot(dx, dy) > 6 };
      dragRef.current = next;
      setDrag(next);
      setHover(next.moved ? actions.current.binAt(e.clientX, e.clientY) : null);
    };
    const up = (e: PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      setHover(null);
      if (!d) return;
      if (!d.moved) {
        // A tap: pick the sentence, then tap a box to put it there.
        setSelected((s) => (s === d.id ? null : d.id));
        return;
      }
      const bin = actions.current.binAt(e.clientX, e.clientY);
      if (bin) actions.current.place(d.id, bin);
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging]);

  const startDrag = (id: string, e: React.PointerEvent) => {
    e.preventDefault();
    const d = { id, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false };
    dragRef.current = d;
    setDrag(d);
  };

  const tray = round.statements.filter((s) => placed[s.id] === undefined);

  return (
    <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-start lg:justify-between lg:gap-[calc(var(--u)*2.5)] lg:pb-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw] lg:pt-[calc(var(--u)*2.03)]">
      {/* Text column (right on desktop); on mobile its children join the outer column so the boxes sit between them */}
      <div className="contents lg:order-1 lg:flex lg:w-[calc(var(--u)*41.72)] lg:min-w-0 lg:flex-1 lg:flex-col lg:self-stretch">
        <LawTitle lawNumber={lawNumber} title={title} className="order-1 lg:self-stretch" />
        <p className="order-2 max-md:-mt-3 text-right text-[17px] leading-normal motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] md:text-[20px] lg:-mt-[calc(var(--u)*0.6)] lg:text-[calc(var(--u)*1.25)]">
          {round.instruction}
        </p>

        {/* The sentences still waiting to be sorted */}
        <div
          className={cn(
            "relative order-3 grid grid-cols-1 gap-3 motion-safe:animate-fade-up min-[480px]:grid-cols-2 md:gap-4 lg:mt-[calc(var(--u)*1.8)] lg:gap-[calc(var(--u)*0.94)]",
            drag && "z-40",
          )}
        >
          {tray.map((s) => {
            const isDragged = drag?.id === s.id && drag.moved;
            return (
              <button
                key={s.id}
                type="button"
                aria-pressed={selected === s.id}
                onPointerDown={(e) => startDrag(s.id, e)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setSelected((cur) => (cur === s.id ? null : s.id));
                  }
                }}
                style={isDragged ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.04)` } : undefined}
                className={cn(
                  "flex min-h-[64px] cursor-grab touch-none items-center rounded-[16px] bg-card px-4 py-3 text-right text-[16px] leading-snug transition-[box-shadow,scale] duration-200 hover:scale-[1.02] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[18px] lg:min-h-[calc(var(--u)*4.4)] lg:rounded-[calc(var(--u)*1.04)] lg:px-[calc(var(--u)*1.04)] lg:py-[calc(var(--u)*0.73)] lg:text-[calc(var(--u)*1.1)]",
                  softCard,
                  softShadow,
                  isDragged && "relative z-30 cursor-grabbing shadow-[0_14px_32px_hsl(var(--mist)/0.8)]",
                  selected === s.id && "ring-4 ring-brand-sun",
                  shaking === s.id && "motion-safe:animate-shake",
                )}
              >
                {s.text}
              </button>
            );
          })}
          {solved && (
            <p
              role="status"
              className="col-span-full flex items-center gap-2 text-[18px] font-bold text-primary motion-safe:animate-fade-up md:text-[22px] lg:gap-[calc(var(--u)*0.52)] lg:text-[calc(var(--u)*1.46)]"
            >
              <span aria-hidden="true">🎉</span>
              {round.praise}
            </p>
          )}
        </div>

        {/* A wrong box opens a popup with that sentence's hint */}
        {hint && (
          <div
            key={hint.id}
            className="fixed inset-0 z-50 flex items-center justify-center bg-foreground/40 p-4 duration-300 motion-safe:animate-in motion-safe:fade-in-0"
            onClick={() => setHint(null)}
          >
            <div
              role="alertdialog"
              aria-modal="true"
              aria-labelledby="sort-hint"
              onClick={(e) => e.stopPropagation()}
              className="flex w-full max-w-[420px] flex-col items-center gap-4 rounded-[24px] bg-card px-6 py-7 text-center shadow-[0_12px_32px_hsl(var(--mist)/0.6)] motion-safe:animate-fade-in-scale md:max-w-[480px] md:gap-5 md:px-8 md:py-9 lg:max-w-[calc(var(--u)*26)] lg:gap-[calc(var(--u)*1.25)] lg:rounded-[calc(var(--u)*1.67)] lg:px-[calc(var(--u)*2.08)] lg:py-[calc(var(--u)*2.08)]"
            >
              <span aria-hidden="true" className="text-[44px] leading-none md:text-[52px] lg:text-[calc(var(--u)*3)]">🤔</span>
              <p id="sort-hint" className="text-[18px] font-bold leading-normal text-alert md:text-[22px] lg:text-[calc(var(--u)*1.35)]">
                {hint.text}
              </p>
              <button
                type="button"
                autoFocus
                onClick={() => setHint(null)}
                className="rounded-full bg-brand-sun px-8 py-3 text-[18px] transition-[filter,transform] duration-200 hover:brightness-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.98] md:text-[20px] lg:px-[calc(var(--u)*2.08)] lg:py-[calc(var(--u)*0.73)] lg:text-[calc(var(--u)*1.15)]"
              >
                הבנתי, ננסה שוב
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Left column on desktop: the two boxes, and the buttons under them. On mobile its children join the outer column. */}
      <div className="contents lg:order-2 lg:flex lg:h-[calc(var(--u)*37.9)] lg:w-[calc(var(--u)*43.75)] lg:shrink-0 lg:flex-col">
      <div
        ref={boxesRef}
        className="order-4 grid grid-cols-2 gap-3 motion-safe:animate-fade-in-scale motion-safe:[animation-delay:80ms] md:gap-5 lg:min-h-0 lg:flex-1 lg:gap-[calc(var(--u)*1.56)]"
      >
        {round.bins.map((b, i) => {
          const tone = BIN_TONES[i];
          const inside = round.statements.filter((s) => placed[s.id] === b.id);
          return (
            <div
              key={b.id}
              ref={(el) => {
                binRefs.current[b.id] = el;
              }}
              className={cn(
                "relative flex min-h-[220px] flex-col rounded-[20px] border-2 border-dashed p-3 transition-[box-shadow,transform] duration-200 md:min-h-[340px] md:rounded-[28px] md:p-5 lg:min-h-0 lg:rounded-[calc(var(--u)*1.88)] lg:border-[calc(var(--u)*0.16)] lg:p-[calc(var(--u)*1.25)]",
                tone.box,
                (hover === b.id || selected) && cn("ring-4", tone.ring),
                hover === b.id && "scale-[1.02]",
              )}
            >
              <h2 className={cn("flex flex-col items-center gap-1 text-center text-[16px] font-bold leading-tight md:text-[24px] lg:gap-[calc(var(--u)*0.4)] lg:text-[calc(var(--u)*1.67)]", tone.head)}>
                <span aria-hidden="true" className="text-[32px] leading-none md:text-[40px] lg:text-[calc(var(--u)*2.6)]">{b.emoji}</span>
                {b.label}
              </h2>
              <ul className="mt-3 flex flex-col gap-2 md:mt-4 lg:mt-[calc(var(--u)*1.04)] lg:gap-[calc(var(--u)*0.6)]">
                {inside.map((s) => (
                  <li
                    key={s.id}
                    className={cn(
                      "rounded-[12px] bg-card px-3 py-2 text-right text-[14px] leading-snug motion-safe:animate-fade-in-scale md:text-[16px] lg:rounded-[calc(var(--u)*0.83)] lg:px-[calc(var(--u)*0.83)] lg:py-[calc(var(--u)*0.5)] lg:text-[calc(var(--u)*0.98)]",
                      softCard,
                    )}
                  >
                    {s.text}
                  </li>
                ))}
              </ul>
              {/* With a sentence picked, the whole box is a tap target */}
              {selected && (
                <button
                  type="button"
                  aria-label={`שים בתיבה: ${b.label}`}
                  onClick={() => place(selected, b.id)}
                  className="absolute inset-0 rounded-[inherit] focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring"
                />
              )}
            </div>
          );
        })}
      </div>

          {/* The round "previous question" arrow back to the pyramid, then the wide "next step" button */}
          <div className="order-5 flex items-center gap-3 md:gap-[14px] lg:mt-[calc(var(--u)*1.56)] lg:gap-[calc(var(--u)*0.729)]">
            <NavButton tone="back" onClick={onBack}>
              לשאלה הקודמת
            </NavButton>
            <NextStepButton step={step} totalSteps={totalSteps} onNext={onNext} className="min-w-0 flex-1" />
          </div>
      </div>
    </div>
  );
}
