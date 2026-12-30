import { useEffect, useRef, useState, type ReactNode } from "react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { playFail, playSuccess } from "../games/driveSounds";
import { NavButton } from "./QuizStep";
import { LawTitle } from "./StepParts";
import { FitText } from "./TopicBubbleStep";

/*
 * Comic questions of the hierarchy law's "משחק ותרגול" step, between the pyramid rounds and the sort
 * question. Each one is a funny comic panel where someone acts above his place in the pyramid (a student
 * sends the teacher to the principal, a passenger picks the bus's route...). His speech bubble (a vector shape
 * over the picture) shows the odd sentence; the player can drag the bubble to another character (its tail turns
 * to whoever it is closest to) and writes in the field under the panel what should be said instead, and each letter shows at once in the bubble in its place; Enter, leaving the
 * field or a short pause in typing checks there is a real sentence, then the praise, an example answer and
 * confetti. Desktop: title, text and buttons on the right, the panel on the left, as in law 3's writing rounds.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (u = px / 19.2 from the 1920px frame).
 * Mobile stacks: title → instruction → panel → field → buttons.
 */

type Box = { left: number; top: number; width: number; height: number };
/** The bubble's oval, in the picture's 1344×768 pixels. */
type Oval = { cx: number; cy: number; rx: number; ry: number };
type Point = { x: number; y: number };
type Bubble = Oval & { tipX: number; tipY: number };

const PW = 1344;
const PH = 768;

/** One closed outline: the oval, opened where the tail leaves it, and the tail to its tip; so the stroke is even all round. */
function bubblePath({ cx, cy, rx, ry, tipX, tipY }: Bubble) {
  const a = Math.atan2((tipY - cy) / ry, (tipX - cx) / rx);
  const spread = 0.2;
  const at = (t: number) => `${(cx + rx * Math.cos(t)).toFixed(1)} ${(cy + ry * Math.sin(t)).toFixed(1)}`;
  return `M ${at(a + spread)} A ${rx} ${ry} 0 1 1 ${at(a - spread)} L ${tipX} ${tipY} Z`;
}

/** Where the text sits: a box inside the oval, in % of the panel. */
const textBox = ({ cx, cy, rx, ry }: Oval): Box => ({
  left: ((cx - rx * 0.7) / PW) * 100,
  top: ((cy - ry * 0.58) / PH) * 100,
  width: ((rx * 1.4) / PW) * 100,
  height: ((ry * 1.16) / PH) * 100,
});

export type ComicRound = {
  id: string;
  /** The 16:9 panel (1344×768). Any bubble drawn in it is covered by the vector bubble below. */
  image: { src: string; alt: string };
  /** The odd sentence, written in the bubble until the player writes a better one. */
  speech: string;
  /** Where the speech bubble starts, in the picture's 1344×768 pixels; the player can drag it to whoever should speak. */
  bubble: Oval;
  /** Each character who can talk, in picture pixels: where the tail ends, by his mouth. The first one says the odd sentence. */
  speakers: Point[];
  /** One sensible answer, shown after the player writes theirs. */
  example: string;
  praise: string;
};

const MIN_WORDS = 2;
const HINT = "כתבו משפט שלם: מה נכון לומר כאן?";
/** The writing field covers the panel's bottom on desktop, so the bubble stays above it. */
const BOTTOM_FREE = PH * 0.84;

/** The character the bubble is closest to, mostly by side (a bubble above someone's head is his). */
function nearestSpeaker({ cx, cy }: Oval, speakers: Point[]) {
  let best = speakers[0];
  let bestD = Infinity;
  for (const p of speakers) {
    const d = Math.hypot(p.x - cx, (p.y - cy) * 0.5);
    if (d < bestD) {
      bestD = d;
      best = p;
    }
  }
  return best;
}

const clampOval = (o: Oval): Oval => ({
  ...o,
  cx: Math.min(Math.max(o.cx, o.rx + 6), PW - o.rx - 6),
  cy: Math.min(Math.max(o.cy, o.ry + 6), BOTTOM_FREE - o.ry),
});

const pct = (b: Box) => ({ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` });

type ComicFixGameProps = {
  lawNumber: number;
  title: string;
  instruction: ReactNode;
  comic: ComicRound;
  /** What the player wrote for this comic, kept when going back and forth. */
  text: string;
  onText: (text: string) => void;
  solved: boolean;
  onSolve: () => void;
  onBack: () => void;
  onForward: () => void;
};

export function ComicFixGame({ lawNumber, title, instruction, comic, text, onText, solved, onSolve, onBack, onForward }: ComicFixGameProps) {
  const [hint, setHint] = useState<string | null>(null);
  const [shaking, setShaking] = useState(false);
  const bubbleRef = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // Where the player dragged each comic's bubble; until then it stays where the comic puts it, on the odd speaker
  const [moved, setMoved] = useState<Record<string, Oval>>({});
  const oval = moved[comic.id] ?? comic.bubble;
  const speaker = moved[comic.id] ? nearestSpeaker(oval, comic.speakers) : comic.speakers[0];
  const bubble: Bubble = { ...oval, tipX: speaker.x, tipY: speaker.y };
  const drag = useRef<{ id: number; x: number; y: number; from: Oval; scale: number } | null>(null);
  const [dragging, setDragging] = useState(false);
  const moveTo = (o: Oval) => setMoved((m) => ({ ...m, [comic.id]: clampOval(o) }));

  const check = () => {
    if (solved) return;
    const words = text.trim().split(/\s+/).filter(Boolean);
    if (words.length < MIN_WORDS) {
      playFail();
      setShaking(true);
      setHint(HINT);
      return;
    }
    setHint(null);
    playSuccess();
    const r = bubbleRef.current?.getBoundingClientRect();
    if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    onSolve();
  };

  // No button: the sentence counts on Enter, when the field loses focus, or once the player stops typing for a moment
  const actions = useRef({ check });
  actions.current = { check };
  useEffect(() => {
    if (solved || text.trim().split(/\s+/).filter(Boolean).length < MIN_WORDS) return;
    const t = window.setTimeout(() => actions.current.check(), 2500);
    return () => window.clearTimeout(t);
  }, [text, solved]);

  useEffect(() => {
    if (!shaking) return;
    const t = window.setTimeout(() => setShaking(false), 450);
    return () => window.clearTimeout(t);
  }, [shaking]);

  return (
    <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-center lg:gap-[calc(var(--u)*3)] lg:py-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw]">
      {/* Text column (right on desktop) */}
      <div className="contents lg:flex lg:w-[calc(var(--u)*22.813)] lg:shrink-0 lg:flex-col lg:self-stretch">
        <LawTitle lawNumber={lawNumber} title={title} className="order-1" />
        <div className="order-2 flex flex-col gap-3 text-right lg:mt-[calc(var(--u)*1.25)] lg:gap-[calc(var(--u)*1)]">
          <p className="text-[17px] leading-normal motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] md:text-[20px] lg:text-[calc(var(--u)*1.042)]">
            {instruction}
          </p>
          <div role="status" key={`${comic.id}-${solved}-${hint}`} className="min-h-[1.5em] motion-safe:animate-fade-up">
            {solved ? (
              <>
                <p className="text-[18px] font-bold leading-snug text-primary md:text-[22px] lg:text-[calc(var(--u)*1.146)]">
                  <span aria-hidden="true">🎉 </span>
                  {comic.praise}
                </p>
                <p className="mt-2 text-[16px] leading-snug md:text-[19px] lg:mt-[calc(var(--u)*0.5)] lg:text-[calc(var(--u)*0.99)]">
                  <span className="font-bold">אפשר גם כך: </span>
                  {comic.example}
                </p>
              </>
            ) : (
              <p className="text-[18px] font-bold leading-snug text-alert md:text-[22px] lg:text-[calc(var(--u)*1.146)]">{hint}</p>
            )}
          </div>
        </div>
        <div className="order-5 flex items-center gap-3 self-stretch md:gap-[14px] lg:mt-auto lg:gap-[calc(var(--u)*0.729)] lg:pt-[calc(var(--u)*1.25)]">
          <NavButton tone="back" onClick={onBack}>
            לשאלה הקודמת
          </NavButton>
          <NavButton tone="next" onClick={onForward} className="min-w-0 flex-1 md:max-w-none lg:w-auto">
            לשאלה הבאה
          </NavButton>
        </div>
      </div>

      {/* The comic panel (on desktop up to 60u wide), with the writing field over its bottom on desktop, as in law 3's writing rounds */}
      <div className="contents lg:relative lg:mr-auto lg:block lg:w-full lg:min-w-0 lg:max-w-[calc(var(--u)*60)] lg:flex-1">
        <div
          key={comic.id}
          ref={panelRef}
          className="relative order-3 aspect-video w-full overflow-hidden rounded-[28px] motion-safe:animate-fade-in-scale md:rounded-[40px] lg:rounded-[calc(var(--u)*2.6)]"
        >
          <img src={comic.image.src} alt={comic.image.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
          <svg viewBox={`0 0 ${PW} ${PH}`} className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
            <path d={bubblePath(bubble)} fill="#fff" stroke="#3a2c2c" strokeWidth={3.6} strokeLinejoin="miter" strokeMiterlimit={12} />
          </svg>
          <div ref={bubbleRef} className="pointer-events-none absolute" style={pct(textBox(oval))} />
          {/* The odd sentence, until the player starts writing: then the player's sentence in its place */}
          <FitText
            key={text.trim() ? "mine" : "odd"}
            text={text.trim() || comic.speech}
            max={0.3}
            style={pct(textBox(oval))}
            className={cn("motion-safe:animate-fade-in-scale", solved && "[&_p]:text-primary")}
          />
          {/* The handle: the whole oval can be dragged (mouse, finger, or arrow keys) to whoever should speak, and the tail turns to him */}
          <div
            role="slider"
            tabIndex={0}
            aria-label="בועת הדיבור: גררו אותה למי שצריך לדבר"
            aria-valuetext={`${Math.round((oval.cx / PW) * 100)}%`}
            title="גררו את הבועה למי שצריך לדבר"
            className={cn(
              "absolute touch-none select-none rounded-[50%] outline-none focus-visible:ring-4 focus-visible:ring-primary/50",
              dragging ? "cursor-grabbing" : "cursor-grab",
            )}
            style={pct({
              left: ((oval.cx - oval.rx) / PW) * 100,
              top: ((oval.cy - oval.ry) / PH) * 100,
              width: ((oval.rx * 2) / PW) * 100,
              height: ((oval.ry * 2) / PH) * 100,
            })}
            onPointerDown={(e) => {
              const r = panelRef.current?.getBoundingClientRect();
              if (!r) return;
              e.preventDefault();
              e.currentTarget.setPointerCapture(e.pointerId);
              drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, from: oval, scale: PW / r.width };
              setDragging(true);
            }}
            onPointerMove={(e) => {
              const d = drag.current;
              if (!d || d.id !== e.pointerId) return;
              moveTo({ ...d.from, cx: d.from.cx + (e.clientX - d.x) * d.scale, cy: d.from.cy + (e.clientY - d.y) * d.scale });
            }}
            onPointerUp={() => {
              drag.current = null;
              setDragging(false);
            }}
            onPointerCancel={() => {
              drag.current = null;
              setDragging(false);
            }}
            onKeyDown={(e) => {
              const step = 40;
              const dx = e.key === "ArrowLeft" ? -step : e.key === "ArrowRight" ? step : 0;
              const dy = e.key === "ArrowUp" ? -step : e.key === "ArrowDown" ? step : 0;
              if (!dx && !dy) return;
              e.preventDefault();
              moveTo({ ...oval, cx: oval.cx + dx, cy: oval.cy + dy });
            }}
          />
        </div>
        {/* On phones the panel is small, so the odd sentence is also written out under it, big enough to read */}
        <p key={`speech-${comic.id}`} dir="rtl" className="order-4 -mb-3 rounded-[16px] border-2 border-[#24323d] bg-white px-4 py-2 text-right text-[17px] font-bold leading-snug motion-safe:animate-fade-up md:hidden">
          <span aria-hidden="true">💬 </span>
          {comic.speech}
        </p>
        <div
          key={`write-${comic.id}`}
          className={cn(
            "order-4 flex motion-safe:animate-fade-up",
            "lg:absolute lg:inset-x-[calc(var(--u)*1.6)] lg:bottom-[calc(var(--u)*1.4)] lg:z-10 lg:h-[calc(var(--u)*3.6)]",
            shaking && "motion-safe:animate-shake",
          )}
        >
          <textarea
            aria-label="מה נכון לומר כאן?"
            dir="rtl"
            value={text}
            maxLength={90}
            placeholder="כתבו כאן מה נכון לומר..."
            onChange={(e) => {
              onText(e.target.value);
              if (hint) setHint(null);
            }}
            onBlur={() => {
              if (!solved && text.trim()) check();
            }}
            onKeyDown={(e) => {
              if (e.key === "Enter" && !e.shiftKey) {
                e.preventDefault();
                check();
              }
            }}
            className="min-h-[96px] w-full flex-1 resize-none rounded-[16px] border-2 border-mist/60 bg-card p-3 text-right text-[17px] leading-snug shadow-[0_6px_24px_rgba(0,0,0,0.18)] outline-none transition-colors placeholder:text-muted-foreground focus:border-primary md:text-[20px] lg:h-full lg:min-h-0 lg:rounded-[calc(var(--u)*0.8)] lg:p-[calc(var(--u)*0.7)] lg:text-[calc(var(--u)*1.042)]"
          />
        </div>
      </div>
    </div>
  );
}
