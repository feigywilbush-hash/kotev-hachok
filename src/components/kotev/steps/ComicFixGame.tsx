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
 * sends the teacher to the principal, a passenger picks the bus's route...). His speech bubble shows the
 * odd sentence; an empty thought bubble waits for the player, who writes in the field under the panel what should really happen. Each letter shows at once in the thought bubble; Enter, leaving the
 * field or a short pause in typing checks there is a real sentence, then the praise, an example answer and
 * confetti. Desktop: title, text and buttons on the right, the panel on the left, as in law 3's writing rounds.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (u = px / 19.2 from the 1920px frame).
 * Mobile stacks: title → instruction → panel → field → buttons.
 */

type Box = { left: number; top: number; width: number; height: number };

export type ComicRound = {
  id: string;
  /** The 16:9 panel, drawn without bubbles. */
  image: { src: string; alt: string };
  /** The odd sentence, in the speech bubble. */
  speech: string;
  /** The speech bubble on the panel, in % of its width and height. */
  speechBox: Box;
  /** Where the speech bubble's tail points: its tip, in % of the panel. */
  speechTail: { x: number; y: number };
  /** The thought bubble on the panel, in % of its width and height. */
  thoughtBox: Box;
  /** One sensible answer, shown after the player writes theirs. */
  example: string;
  praise: string;
};

const MIN_WORDS = 2;
const HINT = "כתבו משפט שלם: מה היה צריך לקרות כאן?";

const pct = (b: Box) => ({ left: `${b.left}%`, top: `${b.top}%`, width: `${b.width}%`, height: `${b.height}%` });

/** A comic speech bubble: a white rounded box with a dark outline and a tail to the speaker. */
function SpeechBubble({ box, tail, text }: { box: Box; tail: { x: number; y: number }; text: string }) {
  // The tail is drawn in the panel's own coordinates (a 160×90 viewBox for 16:9), from the bubble's bottom edge to the speaker.
  const sx = 1.6;
  const sy = 0.9;
  const baseY = (box.top + box.height) * sy - 1.2;
  const cx = (box.left + box.width / 2) * sx;
  const half = Math.min(box.width * sx * 0.12, 5);
  const bx = Math.min(Math.max(tail.x * sx, (box.left + box.width * 0.2) * sx), (box.left + box.width * 0.8) * sx);
  const mid = (bx + cx) / 2;
  const points = `${mid - half},${baseY} ${mid + half},${baseY} ${tail.x * sx},${tail.y * sy}`;
  return (
    <>
      <svg viewBox="0 0 160 90" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full" aria-hidden="true">
        <polygon points={points} fill="#fff" stroke="#24323d" strokeWidth={0.5} strokeLinejoin="round" vectorEffect="non-scaling-stroke" />
      </svg>
      <div
        className="absolute rounded-[18px] border-[2.5px] border-[#24323d] bg-white shadow-[0_4px_14px_rgba(0,0,0,0.18)] lg:rounded-[calc(var(--u)*1.2)] lg:border-[calc(var(--u)*0.16)]"
        style={pct(box)}
      />
      <FitText text={text} max={0.3} style={pct({ left: box.left + box.width * 0.07, top: box.top + box.height * 0.1, width: box.width * 0.86, height: box.height * 0.8 })} />
    </>
  );
}

/** A comic thought bubble: a white cloud, with small circles trailing down to the writing field. */
function ThoughtBubble({ box, text, solved }: { box: Box; text: string; solved: boolean }) {
  // Small circles going down from the cloud's bottom corner, toward the field
  const x = box.left + box.width * 0.22;
  const y = box.top + box.height;
  const dots = [
    { left: x - 0.6, top: y + 1.6, size: 2.6 },
    { left: x - 2.4, top: y + 6.2, size: 1.7 },
  ];
  return (
    <>
      {dots.map((d, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="absolute rounded-full border-2 border-[#24323d] bg-white lg:border-[calc(var(--u)*0.13)]"
          style={{ left: `${d.left}%`, top: `${d.top}%`, width: `${d.size}%`, aspectRatio: "1" }}
        />
      ))}
      <div
        aria-hidden="true"
        className={cn(
          "absolute rounded-[50%] border-[2.5px] border-dashed border-[#24323d] bg-white/95 shadow-[0_4px_14px_rgba(0,0,0,0.18)] transition-colors lg:border-[calc(var(--u)*0.16)]",
          (text || solved) && "border-solid",
          solved && "border-primary",
        )}
        style={pct(box)}
      />
      {text ? (
        <FitText text={text} max={0.26} style={pct({ left: box.left + box.width * 0.16, top: box.top + box.height * 0.17, width: box.width * 0.68, height: box.height * 0.66 })} />
      ) : (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute flex items-center justify-center text-[28px] font-bold text-mist md:text-[40px] lg:text-[calc(var(--u)*2.6)]"
          style={pct(box)}
        >
          💭 ?
        </span>
      )}
    </>
  );
}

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
  const thoughtRef = useRef<HTMLDivElement>(null);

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
    const r = thoughtRef.current?.getBoundingClientRect();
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

      {/* The comic panel, and the writing field under it */}
      <div className="contents lg:flex lg:min-w-0 lg:flex-1 lg:flex-col lg:justify-center lg:gap-[calc(var(--u)*1.1)]">
        <div
          key={comic.id}
          className="relative order-3 aspect-video w-full overflow-hidden rounded-[28px] motion-safe:animate-fade-in-scale md:rounded-[40px] lg:rounded-[calc(var(--u)*2.6)]"
        >
          <img src={comic.image.src} alt={comic.image.alt} draggable={false} className="absolute inset-0 size-full object-cover" />
          <SpeechBubble box={comic.speechBox} tail={comic.speechTail} text={comic.speech} />
          <div ref={thoughtRef} className="pointer-events-none absolute" style={pct(comic.thoughtBox)} />
          <ThoughtBubble box={comic.thoughtBox} text={text.trim()} solved={solved} />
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
            "lg:h-[calc(var(--u)*3.6)]",
            shaking && "motion-safe:animate-shake",
          )}
        >
          <textarea
            aria-label="מה היה צריך לקרות כאן?"
            dir="rtl"
            value={text}
            maxLength={90}
            placeholder="כתבו כאן מה היה צריך לקרות..."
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
