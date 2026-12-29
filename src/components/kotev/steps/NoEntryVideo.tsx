import { useEffect, useRef, useState, type MouseEvent } from "react";
import { burstConfetti } from "@/lib/confetti";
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
 * the video doesn't respect another's privacy. Each moment counts once; the messages say when one was
 * caught, and the end of the video says how many of all of them.
 */
export function NoEntryVideo({
  src,
  poster,
  title,
  moments,
  onFeedback,
}: {
  src: string;
  poster?: string;
  title: string;
  moments: NoEntryMoment[];
  /** Gets each "right / not yet" message (null to clear); the step shows it under its instruction. */
  onFeedback: (message: string | null) => void;
}) {
  const video = useRef<HTMLVideoElement>(null);
  const [caught, setCaught] = useState<boolean[]>(() =>
    moments.map(() => false),
  );
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [ended, setEnded] = useState(false);
  // After a wrong press the sign rests for a moment, so pressing all the time doesn't catch everything.
  const [resting, setResting] = useState(false);
  const count = caught.filter(Boolean).length;

  useEffect(() => {
    onFeedback(feedback ? FEEDBACK_TEXT[feedback.kind] : null);
    if (!feedback) return;
    const t = window.setTimeout(() => setFeedback(null), 2200);
    return () => window.clearTimeout(t);
  }, [feedback, onFeedback]);

  useEffect(() => {
    if (!resting) return;
    const t = window.setTimeout(() => setResting(false), 1500);
    return () => window.clearTimeout(t);
  }, [resting]);

  const press = (e: MouseEvent<HTMLButtonElement>) => {
    if (resting) return;
    const t = video.current?.currentTime ?? 0;
    const i = moments.findIndex((m) => t >= m.start && t <= m.end);
    const key = Date.now();
    if (i === -1) {
      setResting(true);
      return setFeedback({ kind: "early", key });
    }
    if (caught[i]) return setFeedback({ kind: "again", key });
    setCaught((c) => c.map((v, j) => v || j === i));
    setFeedback({ kind: "right", key });
    const r = e.currentTarget.getBoundingClientRect();
    burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
  };

  // A new viewing starts over: from the start (the player's own replay too) or scrubbed back before the first moment.
  const reset = () => {
    setCaught(moments.map(() => false));
    setEnded(false);
    setResting(false);
    setFeedback(null);
  };
  const restartIfAtStart = () => {
    const v = video.current;
    if (v && (ended || v.currentTime < (moments[0]?.start ?? 0))) reset();
  };

  const replay = () => {
    reset();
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
      onPlay={restartIfAtStart}
      onSeeked={restartIfAtStart}
      onEnded={() => setEnded(true)}
      overlay={
        <>
          {/* The sign button sits at the top left, clear of the player's bar and the phone fullscreen toggle,
              and steps aside for the end-of-video summary. It gently breathes, with a soft ring spreading
              from it, to invite a press; after a wrong press it rests and dims for a moment. */}
          {!ended && (
            <button
              type="button"
              onClick={press}
              aria-disabled={resting || undefined}
              aria-label={`אין כניסה! לחצו כשמישהו לא שומר על הפרטיות. תפסת ${count} מתוך ${moments.length}`}
              className="group absolute left-4 top-5 z-10 flex size-14 items-center justify-center rounded-full bg-card p-1 shadow-lg transition-[opacity,filter] duration-300 active:scale-90 md:left-7 md:top-9 md:size-24 lg:left-[calc(var(--u)*1.875)] lg:top-[calc(var(--u)*2.5)] lg:size-[calc(var(--u)*6)] motion-safe:animate-breathe aria-disabled:animate-none aria-disabled:opacity-50 aria-disabled:grayscale"
            >
              {!resting && (
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 rounded-full border-4 border-card motion-safe:animate-soft-ring"
                />
              )}
              <span className="relative flex size-full items-center justify-center rounded-full bg-alert">
                <span className="h-[18%] w-[66%] rounded-[3px] bg-card" />
              </span>
            </button>
          )}

          {ended && (
            <div className="absolute inset-x-0 top-1/2 z-10 mx-auto flex w-fit -translate-y-1/2 flex-col items-center gap-3 rounded-2xl bg-card/95 px-5 py-4 md:gap-4 md:rounded-3xl md:px-9 md:py-6 text-center shadow-xl motion-safe:animate-fade-up lg:gap-[calc(var(--u)*1.25)] lg:px-[calc(var(--u)*2.5)] lg:py-[calc(var(--u)*1.67)]">
              <p className="text-[17px] font-bold md:text-[26px] lg:text-[calc(var(--u)*1.56)]">
                {count === moments.length
                  ? `כל הכבוד! תפסת את כל ${moments.length} המצבים 🎉`
                  : `תפסת ${count} מתוך ${moments.length} מצבים`}
              </p>
              {count < moments.length && (
                <button
                  type="button"
                  onClick={replay}
                  className="rounded-full bg-brand-sun px-5 py-2 text-[15px] md:px-6 md:py-2.5 md:text-[20px] lg:px-[calc(var(--u)*1.56)] lg:py-[calc(var(--u)*0.62)] lg:text-[calc(var(--u)*1.2)]"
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
