import { useEffect, useRef, useState, type MouseEvent } from "react";
import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { StepVideo } from "./StepVideo";

/** A stretch of the video (seconds) where someone crosses a boundary and "אין כניסה" is the right press. */
export type NoEntryMoment = { start: number; end: number };

type Feedback = { kind: "right" | "early" | "again"; key: number } | null;

const FEEDBACK_TEXT: Record<NonNullable<Feedback>["kind"], string> = {
  right: "נכון! כאן היה צריך לעצור ✓",
  early: "עוד לא… תסתכל טוב 👀",
  again: "את המצב הזה כבר תפסת 😊",
};

/**
 * A silent lesson video with a "אין כניסה" sign button on it: the child presses it whenever someone in
 * the video doesn't respect another's privacy. Each moment counts once; the dots show how many were
 * caught, and the end of the video says how many of all of them.
 */
export function NoEntryVideo({
  src,
  poster,
  title,
  moments,
}: {
  src: string;
  poster?: string;
  title: string;
  moments: NoEntryMoment[];
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [caught, setCaught] = useState<boolean[]>(() =>
    moments.map(() => false),
  );
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [ended, setEnded] = useState(false);
  const count = caught.filter(Boolean).length;

  useEffect(() => {
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 1800);
    return () => window.clearTimeout(t);
  }, [feedback]);

  const press = (e: MouseEvent<HTMLButtonElement>) => {
    const t = video.current?.currentTime ?? 0;
    const i = moments.findIndex((m) => t >= m.start && t <= m.end);
    const key = Date.now();
    if (i === -1) return setFeedback({ kind: "early", key });
    if (caught[i]) return setFeedback({ kind: "again", key });
    setCaught((c) => c.map((v, j) => v || j === i));
    setFeedback({ kind: "right", key });
    const r = e.currentTarget.getBoundingClientRect();
    burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  const replay = () => {
    setCaught(moments.map(() => false));
    setEnded(false);
    const v = video.current;
    if (!v) return;
    v.currentTime = 0;
    void v.play().catch(() => {});
  };

  return (
    <StepVideo
      ref={video}
      src={src}
      poster={poster}
      aria-label={title}
      onPlay={() => setEnded(false)}
      onEnded={() => setEnded(true)}
      overlay={
        <>
          {/* The sign button sits at the top left, clear of the player's bar and the phone fullscreen toggle;
              it steps aside for the end-of-video summary. */}
          {!ended && (
            <div className="absolute left-2 top-2 z-10 flex flex-col items-center gap-1.5 md:left-3 md:top-3 lg:left-[calc(var(--u)*0.833)] lg:top-[calc(var(--u)*0.833)] lg:gap-[calc(var(--u)*0.42)]">
              <button
                type="button"
                onClick={press}
                aria-label="אין כניסה! לחצו כשמישהו לא שומר על הפרטיות"
                className="group flex size-12 items-center justify-center rounded-full bg-card p-1 shadow-lg transition-transform duration-150 ease-out active:scale-90 md:size-20 lg:size-[calc(var(--u)*5)] motion-safe:hover:scale-105"
              >
                <span className="flex size-full items-center justify-center rounded-full bg-alert">
                  <span className="h-[18%] w-[66%] rounded-[3px] bg-card" />
                </span>
              </button>
              <span className="rounded-full bg-card/90 px-1.5 py-0.5 text-[11px] font-bold text-alert shadow-sm md:text-[15px] lg:px-[calc(var(--u)*0.52)] lg:text-[calc(var(--u)*0.83)]">
                אין כניסה!
              </span>
              <span
                className="flex gap-1 lg:gap-[calc(var(--u)*0.26)]"
                aria-label={`תפסת ${count} מתוך ${moments.length}`}
              >
                {caught.map((c, i) => (
                  <span
                    key={i}
                    className={cn(
                      "size-2 rounded-full border-2 border-card md:size-2.5 transition-colors lg:size-[calc(var(--u)*0.62)]",
                      c ? "bg-lime" : "bg-card/40",
                    )}
                  />
                ))}
              </span>
            </div>
          )}

          {feedback && (
            <p
              key={feedback.key}
              role="status"
              className={cn(
                "absolute left-1/2 top-3 z-10 -translate-x-1/2 whitespace-nowrap rounded-full px-3 py-1 text-[13px] font-bold shadow-lg motion-safe:animate-fade-up md:text-[18px] lg:top-[calc(var(--u)*0.833)] lg:px-[calc(var(--u)*1.04)] lg:py-[calc(var(--u)*0.42)] lg:text-[calc(var(--u)*1.04)]",
                feedback.kind === "right"
                  ? "bg-lime text-foreground"
                  : "bg-card text-foreground",
              )}
            >
              {FEEDBACK_TEXT[feedback.kind]}
            </p>
          )}

          {ended && (
            <div className="absolute inset-x-0 top-1/2 z-10 mx-auto flex w-fit -translate-y-1/2 flex-col items-center gap-2 rounded-2xl bg-card/95 px-4 py-3 md:gap-3 md:rounded-3xl md:px-6 md:py-4 text-center shadow-xl motion-safe:animate-fade-up lg:gap-[calc(var(--u)*0.83)] lg:px-[calc(var(--u)*1.67)] lg:py-[calc(var(--u)*1.04)]">
              <p className="text-[15px] font-bold md:text-[22px] lg:text-[calc(var(--u)*1.25)]">
                {count === moments.length
                  ? `כל הכבוד! תפסת את כל ${moments.length} המצבים 🎉`
                  : `תפסת ${count} מתוך ${moments.length} מצבים`}
              </p>
              {count < moments.length && (
                <button
                  type="button"
                  onClick={replay}
                  className="rounded-full bg-brand-sun px-4 py-1.5 text-[13px] font-bold md:text-[18px] lg:px-[calc(var(--u)*1.25)] lg:py-[calc(var(--u)*0.52)] lg:text-[calc(var(--u)*1)]"
                >
                  לצפות שוב ולנסות לתפוס הכול
                </button>
              )}
            </div>
          )}
        </>
      }
    />
  );
}
