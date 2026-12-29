import { useEffect, useRef, useState } from "react";
import { Check, X } from "lucide-react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { ArrowLeftIcon } from "../icons";
import { playFail, playSuccess } from "../games/driveSounds";
import { LawTitle, NextStepButton, TiltedPhoto } from "./StepParts";
import { KnockActivity, type DoorEffect } from "./quiz/KnockActivity";
import { ChoiceActivity } from "./SocialVideosStep";

/*
 * "משחק ותרגול" step: a short quiz about respecting a "no entry" in social life.
 * Two kinds of question:
 *  - choice: three answers, the learner picks the one that respects the "no entry". A wrong pick
 *    shakes and is crossed out, the right one gets a check.
 *  - knock: the learner practises knocking politely on the door in the photo.
 *  - pictures: a choice question whose answers are picture cards, laid out as the questions after
 *    the videos of law 3 (title on the right, question and cards on the left, no side photo).
 * "לשאלה הבאה" works whether or not the question was answered; from the second question on, "לשאלה הקודמת" goes back.
 * The last question ends the step with the wide yellow "התקדם לשלב הבא" button instead.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (1vw on a 16:9 screen, smaller on short
 * screens so the step fits without scrolling; u = px / 19.2 from the 1920px Figma frame). See KotevLayout.
 * Mobile stacks: title → photo → progress → question → activity → buttons.
 */

type Photo = { src: string; alt: string };
type Box = { left: number; top: number; width: number; height: number };


export type QuizQuestion =
  | {
      kind: "choice";
      question: string;
      /** Listed right to left as they appear on screen. */
      answers: string[];
      correct: number;
      image: Photo;
    }
  | { kind: "knock"; question: string; instruction: string; image: Photo }
  | {
      kind: "pictures";
      question: string;
      /** Listed right to left as they appear on screen. */
      answers: { text: string; image: string; /** A 4:3 version made for phones, shown instead of cropping `image`. */ phoneImage?: string; imageFocus?: string }[];
      correct: number;
    }
  | {
      kind: "comic";
      question: string;
      /** The comic panel (3:2), drawn with an empty speech bubble. */
      image: string;
      alt: string;
      /** What the boy says, set in the bubble in Polin. */
      speech: string;
      /** The empty bubble's inner box in the picture, in % of its width and height. */
      bubble: Box;
      /** A wider 16:9 version of the panel for desktop, where it spans the whole column like the videos, with its bubble's box. */
      wide?: { image: string; bubble: Box };
      /** Whether the question in the bubble is fine to ask. */
      fits: boolean;
      /** Shown under the answers once it is solved. */
      explain: string;
    };

type QuizStepProps = {
  lawNumber: number;
  title: string;
  questions: QuizQuestion[];
  /** Lesson step shown on the last question's "next step" button. */
  step: number;
  totalSteps: number;
  /** Called from that button after the last question is solved. */
  onFinish?: () => void;
  /** Called with the question's index when it is solved. */
  onSolve?: (question: number) => void;
};

type Bubble = { id: number; text: string; x: number; y: number; loud: boolean };

export function QuizStep({ lawNumber, title, questions, step, totalSteps, onFinish, onSolve }: QuizStepProps) {
  const [index, setIndex] = useState(0);
  const [solvedSet, setSolvedSet] = useState<Set<number>>(() => new Set());
  const [wrong, setWrong] = useState<number[]>([]);
  const [bubbles, setBubbles] = useState<Bubble[]>([]);
  const doorRef = useRef<HTMLDivElement>(null);
  const bubbleId = useRef(0);

  const q = questions[index];
  const last = index === questions.length - 1;
  const solved = solvedSet.has(index);

  // The question just answered right moves on by itself (not when coming back to an answered one).

  // The knock question stays put when it is solved (with confetti), and the learner can knock again.
  const knockRound = 0;

  const markSolved = () => {
    setSolvedSet((s) => new Set(s).add(index));
    if (q.kind === "knock") {
      const r = doorRef.current?.getBoundingClientRect();
      if (r) burstConfetti({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
    }
    onSolve?.(index);
  };

  const pick = (i: number) => {
    if (q.kind !== "choice" || solved || wrong.includes(i)) return;
    if (i === q.correct) {
      playSuccess();
      markSolved();
    } else {
      playFail();
      setWrong((w) => [...w, i]);
    }
  };

  const go = (to: number) => {
    setIndex(to);
    setWrong([]);
    setBubbles([]);
  };

  const onDoor = (e: DoorEffect) => {
    const id = ++bubbleId.current;
    const loud = e.action === "hard";
    setBubbles((b) => [...b.slice(-4), { id, text: e.label, x: 30 + Math.random() * 40, y: 22 + Math.random() * 30, loud }]);
    // The door jolts with each knock: a big shake for a hard knock, a small tap otherwise.
    if (e.action === "pause" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const d = loud ? 6 : 2;
    doorRef.current?.animate(
      [{ translate: "0 0" }, { translate: `-${d}px 0` }, { translate: `${d}px 0` }, { translate: `-${d / 2}px 0` }, { translate: "0 0" }],
      { duration: loud ? 400 : 220, easing: "ease-in-out" },
    );
  };

  // Load every question's pictures as soon as the step opens, so the next questions show at once.
  useEffect(() => {
    const phone = window.matchMedia("(max-width: 767px)").matches;
    for (const q of questions) {
      const urls = q.kind === "comic" ? [(!phone && q.wide?.image) || q.image] : q.kind === "pictures" ? q.answers.map((a) => (phone && a.phoneImage) || a.image) : "image" in q && q.image ? [q.image.src] : [];
      for (const src of urls) new Image().src = src;
    }
  }, [questions]);

  useEffect(() => {
    if (!bubbles.length) return;
    const t = window.setTimeout(() => setBubbles((b) => b.slice(1)), 1100);
    return () => window.clearTimeout(t);
  }, [bubbles]);

  // One row: from the second question on, the round "previous question" arrow, then "next question"
  // (or, on the last question, the next step). Neither waits for an answer.
  const endButtons = (className?: string) => (
    <div className={cn("flex items-center gap-3 md:gap-[14px] lg:gap-[calc(var(--u)*0.729)]", className)}>
      {index > 0 && (
        <NavButton tone="back" onClick={() => go(index - 1)}>
          לשאלה הקודמת
        </NavButton>
      )}
      {last ? (
        <NextStepButton step={step} totalSteps={totalSteps} onNext={() => onFinish?.()} className="min-w-0 flex-1" />
      ) : (
        <NavButton tone="next" onClick={() => go(index + 1)} className="min-w-0 flex-1 md:max-w-none lg:w-auto">
          לשאלה הבאה
        </NavButton>
      )}
    </div>
  );

  if (q.kind === "comic") {
    const comicProps = {
      q,
      solved,
      wrong: wrong.length ? wrong[0] === 1 : null,
      onWrong: (fits: boolean) => setWrong([fits ? 1 : 0]),
      onSolved: markSolved,
    };
    return (
      <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-center lg:gap-[calc(var(--u)*3)] lg:py-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw]">
        <div className="contents lg:flex lg:w-[calc(var(--u)*22.813)] lg:shrink-0 lg:flex-col lg:self-stretch">
          <LawTitle lawNumber={lawNumber} title={title} className="order-1" />
          <p
            key={`q${index}`}
            className="order-2 whitespace-normal text-right md:whitespace-pre-line text-[19px] font-bold leading-normal motion-safe:animate-fade-up md:text-[22px] lg:mt-[calc(var(--u)*0.833)] lg:text-[calc(var(--u)*1.25)]"
          >
            {q.question}
          </p>
          <ComicActivity
            key={`a${index}`}
            part="answers"
            {...comicProps}
            className="order-5 mx-auto w-full md:max-w-[640px] lg:hidden"
          />
          <p
            role="status"
            key={`e${index}`}
            className={cn(
              "order-5 min-h-[1.5em] text-center text-[16px] text-primary leading-normal md:text-[18px] lg:mt-[calc(var(--u)*1.667)] lg:text-right lg:text-[calc(var(--u)*1.146)]",
              solved && "font-bold motion-safe:animate-fade-up",
            )}
          >
            {solved ? q.explain : wrong.length ? "לא בדיוק, נסו שוב 🙂" : ""}
          </p>
          {endButtons("order-6 lg:mt-auto")}
        </div>
        <ComicActivity
          key={`c${index}`}
          part="figure"
          {...comicProps}
          className="order-4 mx-auto motion-safe:animate-fade-up md:max-w-[640px] lg:mr-auto lg:ml-0 lg:w-[50vw] lg:max-w-none lg:shrink-0"
        />
      </div>
    );
  }

  if (q.kind === "pictures") {
    // Picture answers: the title, the question, the question dots and the buttons sit in the right
    // column, so the picture cards on the left can take the whole height of the step.
    return (
      <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-center lg:gap-[calc(var(--u)*3)] lg:py-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw]">
        {/* Title and question at the top of the column, the buttons (side by side) at its bottom. */}
        <div className="contents lg:flex lg:w-[calc(var(--u)*22.813)] lg:shrink-0 lg:flex-col lg:self-stretch">
          <LawTitle lawNumber={lawNumber} title={title} className="order-1" />
          <p
            key={`q${index}`}
            className="order-2 whitespace-normal text-right md:whitespace-pre-line text-[19px] font-bold leading-normal motion-safe:animate-fade-up md:text-[22px] lg:mt-[calc(var(--u)*0.833)] lg:text-[calc(var(--u)*1.25)]"
          >
            {q.question}
          </p>
          {endButtons("order-5 lg:mt-auto")}
        </div>
        <div key={`p${index}`} className="order-4 flex w-full flex-col lg:h-[calc(var(--u)*36)] lg:min-w-0 lg:flex-1">
          <ChoiceActivity
            activity={{ kind: "choice", question: q.question, answers: q.answers, correct: q.correct }}
            onSolved={markSolved}
            done={solved}
            hideQuestion
          />
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 px-4 pb-10 pt-6 md:gap-8 md:px-8 md:pt-10 lg:flex-row lg:items-center lg:gap-[calc(var(--u)*2.865)] lg:py-[calc(var(--u)*1.5)] lg:pl-[2.9vw] lg:pr-[3.6vw]">
      {/* Text column: on mobile its children join the outer column so the photo can sit after the title. */}
      <div className="contents lg:order-1 lg:flex lg:min-w-0 lg:flex-1 lg:flex-col">
        <div className="contents lg:flex lg:items-end lg:justify-between lg:gap-[calc(var(--u)*2)]">
          <LawTitle lawNumber={lawNumber} title={title} className="order-1 lg:shrink-0" />

        </div>

        <p
          key={`q${index}`}
          className="order-4 whitespace-pre-line text-right text-[19px] font-bold leading-normal motion-safe:animate-fade-up md:text-[22px] lg:mt-[calc(var(--u)*0.859)] lg:text-[calc(var(--u)*1.25)]"
        >
          {q.question}
        </p>

        {q.kind === "choice" ? (
          <div
            key={`a${index}`}
            role="radiogroup"
            aria-label="בחר תשובה"
            className="order-5 flex flex-col gap-3 motion-safe:animate-fade-up motion-safe:[animation-delay:100ms] md:flex-row md:gap-4 lg:mt-[calc(var(--u)*0.964)] lg:h-[calc(var(--u)*14.063)] lg:gap-[calc(var(--u)*0.781)]"
          >
            {q.answers.map((answer, i) => {
              const isRight = solved && i === q.correct;
              const isWrong = wrong.includes(i);
              return (
                <button
                  key={i}
                  type="button"
                  role="radio"
                  aria-checked={isRight}
                  aria-disabled={isWrong || (solved && !isRight)}
                  onClick={() => pick(i)}
                  className={cn(
                    "flex flex-1 items-center gap-4 rounded-[24px] bg-answer px-5 py-4 text-right text-[17px] leading-normal transition-[transform,box-shadow,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:flex-col md:justify-center md:gap-5 md:rounded-[30px] md:px-5 md:pb-8 md:pt-7 md:text-center md:text-[18px] lg:basis-0 lg:gap-[calc(var(--u)*1.042)] lg:rounded-[calc(var(--u)*1.5625)] lg:px-[calc(var(--u)*1.5625)] lg:pb-[calc(var(--u)*2.083)] lg:pt-[calc(var(--u)*1.823)] lg:text-[calc(var(--u)*1.042)]",
                    !solved && !isWrong && "hover:-translate-y-1 hover:shadow-[0_8px_20px_hsl(var(--mist)/0.45)] lg:hover:-translate-y-[calc(var(--u)*0.208)]",
                    isWrong && "opacity-60 motion-safe:animate-shake",
                    solved && !isRight && "opacity-60",
                    isRight && "shadow-[0_0_0_2px_hsl(var(--primary)/0.35)] lg:shadow-[0_0_0_calc(var(--u)*0.104)_hsl(var(--primary)/0.35)]",
                  )}
                >
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card md:size-[53px] lg:size-[calc(var(--u)*2.76)]">
                    {isRight && <Check aria-hidden="true" strokeWidth={3} className="size-5 text-primary motion-safe:animate-fade-in-scale md:size-6 lg:size-[calc(var(--u)*1.25)]" />}
                    {isWrong && <X aria-hidden="true" strokeWidth={3} className="size-5 text-alert md:size-6 lg:size-[calc(var(--u)*1.25)]" />}
                  </span>
                  <span>{answer}</span>
                </button>
              );
            })}
            <p role="status" className="sr-only">
              {solved ? "נכון!" : wrong.length ? "לא נכון, נסה תשובה אחרת" : ""}
            </p>
          </div>
        ) : (
          <div key={`k${index}`} className="order-5 motion-safe:animate-fade-up motion-safe:[animation-delay:100ms] max-md:contents">
            {/* Phones: instruction, then the door, then the knocks (the door sits between them by order). */}
            <p className="max-md:order-5 whitespace-normal text-right md:whitespace-pre-line text-[16px] leading-normal md:text-[18px] lg:mt-[calc(var(--u)*0.755)] lg:text-[calc(var(--u)*1.042)]">
              {q.instruction}
            </p>
            <KnockActivity key={`knock${index}-${knockRound}`} solved={solved} onSolved={markSolved} onEffect={onDoor} className="max-md:order-7 md:mt-5 lg:mt-[calc(var(--u)*1.302)]" />
          </div>
        )}

        {endButtons(cn("order-6", q.kind === "choice" && "lg:mt-[calc(var(--u)*1.406)]", q.kind === "knock" && "max-md:order-8"))}
      </div>

      <div className={cn("relative order-2 mx-auto w-full max-w-[280px] md:max-w-[340px] lg:order-none lg:mx-0 lg:w-[calc(var(--u)*25.625)] lg:max-w-none lg:shrink-0", q.kind === "knock" && "max-md:order-6 max-md:max-w-none")}>
        <div ref={doorRef}>
          <TiltedPhoto key={`photo${index}`} image={q.image} bareOnPhone={q.kind === "knock"} />
        </div>
        {bubbles.map((b) => (
          <span
            key={b.id}
            aria-hidden="true"
            className={cn(
              "pointer-events-none absolute z-10 -translate-x-1/2 whitespace-nowrap rounded-full bg-card/90 px-3 py-1 font-bold shadow-md motion-safe:animate-float-away lg:px-[calc(var(--u)*0.781)] lg:py-[calc(var(--u)*0.26)]",
              b.loud ? "text-[22px] text-alert md:text-[26px] lg:text-[calc(var(--u)*1.667)]" : "text-[16px] text-foreground md:text-[18px] lg:text-[calc(var(--u)*1.25)]",
            )}
            style={{ left: `${b.x}%`, top: `${b.y}%` }}
          >
            {b.text}
          </span>
        ))}
      </div>
    </div>
  );
}

/** The comic picture with the boy's words set in its empty bubble (Polin, sized to the bubble). */
function ComicPanel({ image, bubble, alt, speech, className }: { image: string; bubble: Box; alt: string; speech: string; className?: string }) {
  return (
    <div className={cn("relative", className)}>
      <img src={image} alt={alt} draggable={false} className="block size-full rounded-[12px] object-cover lg:rounded-[calc(var(--u)*0.729)]" />
      <figcaption
        className="absolute flex items-center justify-center text-center font-bold leading-[1.2] text-foreground [container-type:size]"
        style={{ left: `${bubble.left}%`, top: `${bubble.top}%`, width: `${bubble.width}%`, height: `${bubble.height}%` }}
      >
        <span className="text-[min(24cqh,10cqw)]">{speech}</span>
      </figcaption>
    </div>
  );
}

/**
 * A comic question in two parts: the panel (left on desktop, as wide as the videos) and the two answers,
 * fits / doesn't fit (under the question on desktop, under the panel on phones).
 */
function ComicActivity({
  q,
  part,
  solved,
  wrong,
  onWrong,
  onSolved,
  className,
}: {
  q: Extract<QuizQuestion, { kind: "comic" }>;
  part: "figure" | "answers";
  solved: boolean;
  /** The answer picked wrongly (true = "fits"), if any. */
  wrong: boolean | null;
  onWrong: (fits: boolean) => void;
  onSolved: () => void;
  className?: string;
}) {
  const pick = (fits: boolean) => {
    if (solved || wrong === fits) return;
    if (fits === q.fits) {
      playSuccess();
      onSolved();
    } else {
      playFail();
      onWrong(fits);
    }
  };
  if (part === "figure")
    return (
      <figure
        className={cn(
          "relative w-full overflow-hidden rounded-[18px] bg-card p-2 shadow-[0_4px_14px_hsl(var(--mist)/0.4)] lg:rounded-[calc(var(--u)*1.042)] lg:p-[calc(var(--u)*0.417)]",
          className,
        )}
      >
        <ComicPanel image={q.image} bubble={q.bubble} alt={q.alt} speech={q.speech} className={cn("aspect-[3/2]", q.wide && "lg:hidden")} />
        {q.wide && <ComicPanel image={q.wide.image} bubble={q.wide.bubble} alt={q.alt} speech={q.speech} className="hidden aspect-video lg:block" />}
        {/* Desktop: the two answers sit on the picture, near its bottom. */}
        <ComicAnswers
          {...{ q, solved, wrong, pick }}
          className="absolute bottom-[calc(var(--u)*1.25)] left-1/2 hidden w-[calc(var(--u)*22)] -translate-x-1/2 lg:grid [&>button]:!opacity-100 [&>button]:shadow-[0_6px_20px_rgb(0_0_0/0.25)] [&>button[data-dim=true]>span]:opacity-50"
        />
      </figure>
    );

  return <ComicAnswers {...{ q, solved, wrong, pick }} className={className} />;
}

/** The two answers of a comic question: fits / doesn't fit. */
function ComicAnswers({
  q,
  solved,
  wrong,
  pick,
  className,
}: {
  q: Extract<QuizQuestion, { kind: "comic" }>;
  solved: boolean;
  wrong: boolean | null;
  pick: (fits: boolean) => void;
  className?: string;
}) {
  const options = [
    { fits: true, label: "מתאים", icon: "👍" },
    { fits: false, label: "לא מתאים", icon: "✋" },
  ];
  return (
    <div role="radiogroup" aria-label="האם מתאים לשאול?" className={cn("grid grid-cols-2 gap-3 md:gap-4 lg:gap-[calc(var(--u)*0.833)]", className)}>
      {options.map((o) => {
        const isRight = solved && o.fits === q.fits;
        const isWrong = wrong === o.fits && !solved;
        return (
          <button
            key={String(o.fits)}
            type="button"
            role="radio"
            aria-checked={isRight}
            data-dim={isWrong || (solved && !isRight)}
            onClick={() => pick(o.fits)}
            className={cn(
              "flex items-center justify-center gap-3 whitespace-nowrap rounded-[18px] bg-card px-3 py-4 text-[17px] font-bold shadow-[0_4px_14px_hsl(var(--mist)/0.4)] transition-[transform,box-shadow,opacity] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[20px] lg:gap-[calc(var(--u)*0.521)] lg:rounded-[calc(var(--u)*1.042)] lg:px-[calc(var(--u)*0.521)] lg:py-[calc(var(--u)*1.042)] lg:text-[calc(var(--u)*1.146)]",
              !solved && !isWrong && "hover:-translate-y-0.5 hover:shadow-[0_6px_16px_hsl(var(--mist)/0.45)]",
              isWrong && "opacity-55 motion-safe:animate-shake",
              solved && !isRight && "opacity-55",
              isRight && "shadow-[0_0_0_2px_hsl(var(--primary)/0.45)]",
            )}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-answer lg:size-[calc(var(--u)*1.875)]">
              {isRight && <Check aria-hidden="true" strokeWidth={3} className="size-4 text-primary lg:size-[calc(var(--u)*1.042)]" />}
              {isWrong && <X aria-hidden="true" strokeWidth={3} className="size-4 text-alert lg:size-[calc(var(--u)*1.042)]" />}
            </span>
            <span aria-hidden="true">{o.icon}</span>
            <span>{o.label}</span>
          </button>
        );
      })}
    </div>
  );
}

export function NavButton({
  tone,
  onClick,
  disabled,
  className,
  children,
}: {
  tone: "next" | "back";
  onClick: () => void;
  disabled?: boolean;
  className?: string;
  children: string;
}) {
  const back = tone === "back";
  // "Back" is only its round arrow, beside the wide "next" button on the same row; its text stays for screen readers.
  if (back)
    return (
      <button
        type="button"
        onClick={onClick}
        disabled={disabled}
        aria-label={children}
        title={children}
        className="group flex shrink-0 items-center justify-center rounded-full bg-lime-soft/50 p-3 transition-[filter,transform,opacity] duration-200 hover:brightness-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] disabled:cursor-not-allowed disabled:opacity-60 md:p-4 lg:p-[calc(var(--u)*0.833)]"
      >
        <span className="flex size-11 items-center justify-center md:size-[53px] lg:size-[calc(var(--u)*2.76)]">
          <ArrowLeftIcon className="size-6 rotate-180 text-foreground transition-transform duration-300 ease-out motion-safe:group-hover:translate-x-1 lg:size-[calc(var(--u)*1.25)] lg:motion-safe:group-hover:translate-x-[calc(var(--u)*0.26)]" />
        </span>
      </button>
    );
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "group flex w-full items-center gap-4 rounded-full p-3 transition-[filter,transform,opacity] duration-200 hover:brightness-[1.03] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:brightness-100 md:max-w-[479px] md:gap-6 md:p-4 lg:w-[calc(var(--u)*24.948)] lg:max-w-none lg:gap-[calc(var(--u)*1.25)] lg:p-[calc(var(--u)*0.833)]",
        back ? "flex-row-reverse justify-end bg-lime-soft" : "justify-end bg-lime",
        className,
      )}
    >
      <span className="text-[18px] md:text-[24px] lg:text-[calc(var(--u)*1.25)]">{children}</span>
      <span className="flex size-11 items-center justify-center rounded-full bg-card md:size-[53px] lg:size-[calc(var(--u)*2.76)]">
        <ArrowLeftIcon
          className={cn(
            "size-6 text-primary transition-transform duration-300 ease-out lg:size-[calc(var(--u)*1.25)]",
            back
              ? "rotate-180 motion-safe:group-hover:translate-x-1 lg:motion-safe:group-hover:translate-x-[calc(var(--u)*0.26)]"
              : "motion-safe:group-enabled:group-hover:-translate-x-1 lg:motion-safe:group-enabled:group-hover:-translate-x-[calc(var(--u)*0.26)]",
          )}
        />
      </span>
    </button>
  );
}
