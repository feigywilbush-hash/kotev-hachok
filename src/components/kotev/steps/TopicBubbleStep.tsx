import { useEffect, useLayoutEffect, useRef, useState, type ReactNode } from "react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { playFail, playSuccess } from "../games/driveSounds";
import { NavButton } from "./QuizStep";
import { LawTitle, NextStepButton, ReplayIconButton } from "./StepParts";

/*
 * "משחק ותרגול" step of the joining-a-group law (Figma "משחק ותרגול חוק 3/4/5"): two friends talk on a
 * bench and their speech bubble shows the topic. A third boy wants to join; his bubble is empty. The
 * player drags one of the three picture cards into his bubble (or taps a card): the right one belongs to
 * the friends' topic. A right pick stays in his bubble with confetti and a success sound; a wrong one
 * shakes, goes back and shows a hint. The green "next" button moves to the next round (a new topic);
 * the last round has the yellow "התקדם לשלב הבא" button instead.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (1vw on a 16:9 screen, smaller on short
 * screens so the step fits without scrolling; u = px / 19.2 from the 1920px Figma frame). See KotevLayout.
 * Mobile stacks: title → instruction → scene → cards → buttons.
 *
 * After the picture rounds come the optional writing rounds: the friends' bubble shows a sentence on a
 * harder topic (a vacation, dreams, school), and in place of the picture cards the player writes what the
 * joining boy says. Each letter shows at once in the boy's bubble; "הצטרפתי לשיחה" checks there is a real
 * sentence and gives the praise and confetti.
 */

type Picture = { src: string; alt: string };

export type TopicOption = { id: string; image: Picture };

export type TopicRound = {
  /** What the friends talk about: shown in their speech bubble. */
  topic: Picture;
  /** Three pictures; `correct` is the id of the one that fits the topic. */
  options: TopicOption[];
  correct: string;
  /** Shown when a picture that doesn't fit is dropped. */
  hint: string;
  /** Shown when the round is solved. */
  praise: string;
};

export type WriteRound = {
  /** What the friends say, written in their speech bubble. */
  topic: string;
  /** Replaces the step's instruction on this round. */
  instruction: ReactNode;
  /** Shown once the player has joined with a sentence; can suggest one more idea. */
  praise: string;
};

/** Fewest words the boy's sentence needs before it counts. */
const MIN_WORDS = 2;
const WRITE_HINT = "כתבו משפט שלם שקשור למה שהחברים מדברים עליו, ואז לחצו על \"הצטרפתי לשיחה\".";

/**
 * Text that shrinks until it fits its box (the speech bubbles are small, and a typed sentence can be long).
 * The box is absolutely placed by `style`; the font starts at `max` percent of the box height.
 */
function FitText({ text, style, className, max = 0.34 }: { text: string; style: React.CSSProperties; className?: string; max?: number }) {
  const boxRef = useRef<HTMLDivElement>(null);
  const textRef = useRef<HTMLParagraphElement>(null);
  const [size, setSize] = useState(0);

  useLayoutEffect(() => {
    const box = boxRef.current;
    const p = textRef.current;
    if (!box || !p) return;
    const fit = () => {
      const h = box.clientHeight;
      const w = box.clientWidth;
      if (!h || !w) return;
      let lo = 6;
      let hi = Math.max(lo, h * max);
      // Binary search for the biggest size whose text still fits inside the box
      for (let i = 0; i < 12; i++) {
        const mid = (lo + hi) / 2;
        p.style.fontSize = `${mid}px`;
        if (p.scrollHeight <= h && p.scrollWidth <= w) lo = mid;
        else hi = mid;
      }
      p.style.fontSize = `${lo}px`;
      setSize(lo);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(box);
    return () => ro.disconnect();
  }, [text, max]);

  return (
    <div ref={boxRef} className={cn("pointer-events-none absolute flex items-center justify-center overflow-hidden", className)} style={style}>
      <p
        ref={textRef}
        dir="rtl"
        className="w-full break-words text-center font-bold leading-[1.15] text-foreground"
        style={size ? { fontSize: `${size}px` } : undefined}
      >
        {text}
      </p>
    </div>
  );
}

type TopicBubbleStepProps = {
  lawNumber: number;
  title: string;
  instruction: ReactNode;
  /** The bench scene (its friends' bubble is drawn in the picture) and the joining boy's empty bubble. */
  scene: Picture;
  /** The same scene widened to the sides (1040×544, the original 180px from its left), for the writing rounds on desktop. */
  wideScene?: Picture;
  bubble: string;
  rounds: TopicRound[];
  /** Writing rounds after the picture rounds. */
  writeRounds?: WriteRound[];
  step: number;
  totalSteps: number;
  onNext?: () => void;
  onSolve?: (round: number) => void;
};

/*
 * Places on the 682×545 scene from the Figma frame, in percent: the topic picture inside the friends'
 * bubble, the boy's empty bubble, and the dropped picture inside that bubble's oval.
 */
const TOPIC_BOX = { left: 22.14, top: 8.26, width: 18.77, height: 16.88 };
const BUBBLE_BOX = { left: 53.81, top: 2.94, width: 26.83, height: 25.32 };
const ANSWER_BOX = { left: 57.6, top: 5.3, width: 19.4, height: 15.6 };
/** The writing rounds' text boxes, inside the white ovals of the friends' bubble and of the boy's bubble. */
const TOPIC_TEXT_BOX = { left: 19.6, top: 10.2, width: 23, height: 12.2 };
const ANSWER_TEXT_BOX = { left: 58.4, top: 6.4, width: 17.8, height: 13 };

type Drag = { id: string; x0: number; y0: number; dx: number; dy: number; moved: boolean };

const pct = (b: { left: number; top: number; width: number; height: number }) => ({
  left: `${b.left}%`,
  top: `${b.top}%`,
  width: `${b.width}%`,
  height: `${b.height}%`,
});

export function TopicBubbleStep({ lawNumber, title, instruction, scene, wideScene, bubble, rounds, writeRounds = [], step, totalSteps, onNext, onSolve }: TopicBubbleStepProps) {
  const [round, setRound] = useState(0);
  const [solved, setSolved] = useState(false);
  const [hint, setHint] = useState<string | null>(null);
  const [shaking, setShaking] = useState<string | null>(null);
  const [drag, setDrag] = useState<Drag | null>(null);
  const [over, setOver] = useState(false);
  const sceneRef = useRef<HTMLDivElement>(null);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<Drag | null>(null);
  /** What the player wrote in each writing round, kept when going back and forth. */
  const [texts, setTexts] = useState<string[]>(() => writeRounds.map(() => ""));
  /** Writing rounds the player has already joined. */
  const [joined, setJoined] = useState<boolean[]>(() => writeRounds.map(() => false));

  const total = rounds.length + writeRounds.length;
  const writeIndex = round - rounds.length;
  const writing = writeIndex >= 0;
  const current = rounds[Math.min(round, rounds.length - 1)];
  const currentWrite = writing ? writeRounds[writeIndex] : null;
  const last = round === total - 1;
  const wideWrite = !!currentWrite && !!wideScene;

  /** True when a viewport point is on the scene (the whole picture counts, so small hands still hit it). */
  const onScene = (x: number, y: number) => {
    const r = sceneRef.current?.getBoundingClientRect();
    return !!r && x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
  };

  const choose = (id: string) => {
    if (solved) return;
    if (id === current.correct) {
      setSolved(true);
      setHint(null);
      playSuccess();
      const r = bubbleRef.current?.getBoundingClientRect();
      if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
      onSolve?.(round);
    } else {
      playFail();
      setShaking(id);
      setHint(current.hint);
    }
  };

  const joinConversation = () => {
    if (!writing) return;
    const words = texts[writeIndex].trim().split(/\s+/).filter(Boolean);
    if (words.length < MIN_WORDS) {
      playFail();
      setShaking("write");
      setHint(WRITE_HINT);
      return;
    }
    setHint(null);
    setSolved(true);
    setJoined((j) => j.map((v, i) => (i === writeIndex ? true : v)));
    playSuccess();
    const r = bubbleRef.current?.getBoundingClientRect();
    if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    onSolve?.(round);
  };

  const goRound = (to: number) => {
    // A writing round already joined opens as solved, with its sentence in the bubble
    const wi = to - rounds.length;
    setSolved(wi >= 0 && joined[wi]);
    setHint(null);
    setShaking(null);
    setRound(to);
  };

  // A right pick moves on by itself to the next round, after the praise and confetti have shown.
  useEffect(() => {
    if (!solved || last || writing) return;
    const t = window.setTimeout(() => goRound(round + 1), 2200);
    return () => window.clearTimeout(t);
  }, [solved, last, round, writing]);

  useEffect(() => {
    if (!shaking) return;
    const t = window.setTimeout(() => setShaking(null), 450);
    return () => window.clearTimeout(t);
  }, [shaking]);

  // The drag listeners live across renders, so they reach the latest state through this ref.
  const actions = useRef({ choose, onScene });
  actions.current = { choose, onScene };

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
      setOver(next.moved && actions.current.onScene(e.clientX, e.clientY));
    };
    const up = (e: PointerEvent) => {
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      setOver(false);
      if (!d) return;
      // A tap picks the card too; a drag counts only when it lands on the scene.
      if (!d.moved || actions.current.onScene(e.clientX, e.clientY)) actions.current.choose(d.id);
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
    if (solved) return;
    e.preventDefault();
    const d = { id, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false };
    dragRef.current = d;
    setDrag(d);
  };

  const answer = current.options.find((o) => o.id === current.correct)!;

  return (
    <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-center lg:gap-[calc(var(--u)*3)] lg:py-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw]">
      {/* Text column (right on desktop): the law's title, the game's explanation and feedback under it,
          then the buttons, so the game on the left can take the whole height of the step */}
      <div className="contents lg:flex lg:w-[calc(var(--u)*22.813)] lg:shrink-0 lg:flex-col">
        <LawTitle lawNumber={lawNumber} title={title} className="order-1" />
        <div className="order-2 flex flex-col gap-3 text-right lg:mt-[calc(var(--u)*1.25)] lg:gap-[calc(var(--u)*1)]">
          <p
            key={writing ? `write-${writeIndex}` : "pictures"}
            className="text-[17px] leading-normal motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] md:text-[20px] lg:text-[calc(var(--u)*1.042)]"
          >
            {currentWrite ? currentWrite.instruction : instruction}
          </p>
          <p
            role="status"
            key={`${round}-${solved}-${hint}`}
            className={cn(
              "min-h-[1.5em] text-[18px] font-bold leading-snug motion-safe:animate-fade-up md:text-[22px] lg:text-[calc(var(--u)*1.146)]",
              solved ? "text-primary" : "text-alert",
            )}
          >
            {solved ? (
              <>
                <span aria-hidden="true">🎉 </span>
                {currentWrite ? currentWrite.praise : current.praise}
              </>
            ) : (
              hint
            )}
          </p>
        </div>
        {/* As in law 2's pyramid: from the second round a round "previous" arrow (on the last round a round "play again" icon), then "next question"
            (the last round has the wide "next step" button instead). Neither waits for an answer. */}
        <div className="order-5 flex items-center gap-3 self-stretch md:gap-[14px] lg:mt-auto lg:gap-[calc(var(--u)*0.729)]">
          {last ? (
            <ReplayIconButton onClick={() => goRound(0)} />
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

      {/* Game column (left on desktop): the scene, the picture cards beside it, and the buttons under them */}
      <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:justify-end">
        {/* In the writing rounds on desktop the writing box floats over the bottom of the scene,
            so the scene can be big and the box is wide and easy to write in */}
        <div
          className={cn(
            "contents lg:flex lg:h-[calc(var(--u)*34)] lg:items-stretch lg:gap-[calc(var(--u)*1.98)]",
            currentWrite && "lg:relative lg:h-auto lg:flex-col lg:items-start",
          )}
        >
          {/* Writing rounds: the box where the player writes the boy's sentence, in place of the picture cards */}
          {currentWrite && (
            <div
              key={`write-${writeIndex}`}
              className={cn(
                "order-4 flex flex-col gap-3 rounded-[22px] bg-card p-4 shadow-[4px_8px_50px_rgba(186,160,160,0.08),0_4px_14px_hsl(var(--mist)/0.35)] motion-safe:animate-fade-up md:rounded-[28px] md:p-5 lg:order-none lg:w-[calc(var(--u)*11.2)] lg:shrink-0 lg:gap-[calc(var(--u)*0.8)] lg:rounded-[calc(var(--u)*1.5625)] lg:p-[calc(var(--u)*1.1)]",
                // Over the bottom of the scene, almost as wide as it, the field with its button beside it
                "lg:absolute lg:inset-x-[calc(var(--u)*1.6)] lg:bottom-[calc(var(--u)*1.2)] lg:z-10 lg:grid lg:h-[calc(var(--u)*5.4)] lg:w-auto lg:bg-card/90 lg:backdrop-blur-sm lg:grid-cols-[1fr_auto] lg:items-center lg:gap-[calc(var(--u)*0.6)] lg:p-[calc(var(--u)*0.8)]",
                shaking === "write" && "motion-safe:animate-shake",
              )}
            >
              <textarea
                id={`join-text-${writeIndex}`}
                aria-label="מה תגידו כדי להצטרף לשיחה?"
                dir="rtl"
                value={texts[writeIndex]}
                maxLength={90}
                readOnly={solved}
                placeholder="כתבו כאן את מה שהילד אומר..."
                onChange={(e) => {
                  const v = e.target.value;
                  setTexts((t) => t.map((x, i) => (i === writeIndex ? v : x)));
                  if (hint) setHint(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    joinConversation();
                  }
                }}
                className="min-h-[110px] w-full flex-1 resize-none rounded-[16px] border-2 border-mist/60 bg-background p-3 text-right text-[17px] leading-snug outline-none transition-colors placeholder:text-muted-foreground focus:border-primary md:text-[20px] lg:min-h-0 lg:rounded-[calc(var(--u)*0.8)] lg:p-[calc(var(--u)*0.7)] lg:text-[calc(var(--u)*1.042)] lg:h-full"
              />
              <button
                type="button"
                onClick={joinConversation}
                disabled={solved}
                className="whitespace-nowrap rounded-full bg-primary px-5 py-3 text-[17px] font-bold text-primary-foreground transition-[filter,transform,opacity] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:cursor-default disabled:opacity-50 md:text-[20px] lg:px-[calc(var(--u)*0.6)] lg:py-[calc(var(--u)*0.7)] lg:text-[calc(var(--u)*0.94)]"
              >
                {solved ? "הצטרפת לשיחה ✓" : "הצטרפתי לשיחה"}
              </button>
            </div>
          )}

          {/* The picture cards: a row on mobile, a column beside the scene on desktop */}
          {!currentWrite && (
          <div
            key={`cards-${round}`}
            // Lift the cards over the scene while one of them is dragged onto it
            className={cn("relative order-4 grid grid-cols-3 gap-3 motion-safe:animate-fade-up md:gap-4 lg:order-none lg:flex lg:w-[calc(var(--u)*11.2)] lg:shrink-0 lg:flex-col lg:justify-between lg:gap-[calc(var(--u)*1.2)]", drag && "z-40")}
          >
            {current.options.map((o) => {
              const used = solved && o.id === current.correct;
              const isDragged = drag?.id === o.id && drag.moved;
              return (
                <button
                  key={o.id}
                  type="button"
                  aria-label={o.image.alt}
                  disabled={solved}
                  onPointerDown={(e) => startDrag(o.id, e)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      choose(o.id);
                    }
                  }}
                  style={isDragged ? { transform: `translate(${drag.dx}px, ${drag.dy}px) scale(1.05)` } : undefined}
                  className={cn(
                    "relative flex aspect-[181/170] touch-none items-center justify-center rounded-[22px] bg-card p-2 shadow-[4px_8px_50px_rgba(186,160,160,0.08),0_4px_14px_hsl(var(--mist)/0.35)] transition-[box-shadow,scale,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:rounded-[28px] lg:aspect-auto lg:h-auto lg:min-h-0 lg:flex-1 lg:rounded-[calc(var(--u)*1.5625)] lg:p-[calc(var(--u)*0.45)]",
                    solved ? "cursor-default" : "cursor-grab hover:scale-[1.03]",
                    isDragged && "z-30 cursor-grabbing shadow-[0_14px_32px_hsl(var(--mist)/0.8)]",
                    used && "opacity-30",
                    shaking === o.id && "motion-safe:animate-shake",
                  )}
                >
                  <img src={o.image.src} alt="" draggable={false} className="max-h-full max-w-full object-contain" />
                </button>
              );
            })}
          </div>
          )}

          {/* The scene */}
          <div
            ref={sceneRef}
            className={cn(
              "relative order-3 aspect-[682/545] w-full overflow-hidden rounded-[32px] motion-safe:animate-fade-in-scale md:rounded-[48px] lg:order-none lg:h-full lg:w-auto lg:shrink-0 lg:rounded-[calc(var(--u)*3.125)]",
              currentWrite && wideScene && "lg:order-2 lg:aspect-[1040/544] lg:h-[calc(var(--u)*28)]",
              currentWrite && !wideScene && "lg:order-2 lg:h-[calc(var(--u)*29)]",
              over && "ring-4 ring-brand-sun",
            )}
          >
            {/* Writing rounds on desktop: the scene widened to the sides; the original picture and everything
                placed on it sit in its middle, where the original was (180px into the 1040px-wide picture) */}
            {wideWrite && wideScene && <img src={wideScene.src} alt="" draggable={false} className="absolute inset-0 hidden size-full object-cover lg:block" />}
            <div className={cn("absolute inset-0", wideWrite && "lg:left-[17.31%] lg:right-auto lg:top-[0.18%] lg:w-[65.58%] lg:h-[100.18%]")}>
            <img src={scene.src} alt={scene.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
            {currentWrite ? (
              <FitText key={`topic-${round}`} text={currentWrite.topic} style={pct(TOPIC_TEXT_BOX)} className="motion-safe:animate-fade-in-scale" />
            ) : (
              <img
                key={`topic-${round}`}
                src={current.topic.src}
                alt={current.topic.alt}
                draggable={false}
                className="absolute object-contain motion-safe:animate-fade-in-scale"
                style={pct(TOPIC_BOX)}
              />
            )}
            <div ref={bubbleRef} className="pointer-events-none absolute" style={pct(BUBBLE_BOX)}>
              <img src={bubble} alt="" draggable={false} className={cn("size-full object-fill transition-transform duration-200", over && "scale-105")} />
            </div>
            {currentWrite && texts[writeIndex].trim() && (
              <FitText text={texts[writeIndex]} style={pct(ANSWER_TEXT_BOX)} max={0.3} />
            )}
            {solved && !currentWrite && (
              <img
                src={answer.image.src}
                alt={answer.image.alt}
                draggable={false}
                className="absolute object-contain motion-safe:animate-fade-in-scale"
                style={pct(ANSWER_BOX)}
              />
            )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
