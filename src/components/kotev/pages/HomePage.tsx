import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Download, Lock, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { loadChallengeDays, saveChallengeDays, weekKey, type Access, type Progress } from "@/lib/progress";
import { CHALLENGES, WEEK_DAYS, tipOfTheDay } from "@/home/homeContent";
import { buildThreads, loadStored, FORUM_HASH } from "@/forum/forumData";
import { ArrowLeftIcon, ForumIcon, LessonsIcon } from "../icons";
import { softCard, softShadow } from "../steps/StepParts";
import { LessonVideo } from "../steps/LessonVideo";
import type { Lesson } from "./LessonsPage";

/*
 * "דף הבית": the child's own road.
 *  1. "ממשיכים בדרך": the law and step they stopped at, with one yellow button back into it.
 *  2. Snails collected and laws finished.
 *  3. "המסלול שלי": all 20 laws as stops on the lesson road, the snail standing on the current one.
 *  3. "כל מה שצריך לחוק": the current law's video, its rule in short, the tip of the day, its sheet to print and the challenge at home.
 *  4. Shortcuts: the newest forum question and all lessons.
 * Sizes are px on mobile/tablet and vw on desktop (px / 19.2 from the 1920 frame), like the lessons page.
 */

const SNAIL_SRC = "./assets/snail.png";

export type HomeLesson = Lesson & {
  /** Built laws only: the step names, and the "יישום בבית" sheet to download. */
  sheet?: { href: string; name: string; image: { src: string; alt: string } };
  /** Built laws only: the social-road rule in short, and the law's first video. */
  week?: { rule: ReactNode; video?: { src: string; poster: string; title: string } };
  /** Laws not open to this child yet: in how many days this one opens. */
  opensInDays?: number;
};

type HomePageProps = {
  points: number;
  lessons: HomeLesson[];
  steps: string[];
  progress: Progress;
  /** Which laws are open to this child (law 1 for everyone, then one a week from the sign-up day). */
  access: Access;
  /** Address of a law's step. */
  stepHref: (lesson: number, step: number) => string;
  /** Counts a snail once per key. */
  onEarn: (key: string) => void;
};

/** The title band in the top strip: a handwritten hello over the coral question. */
export function HomeBanner({ userName }: { userName: string }) {
  return (
    <header className="flex h-full flex-col justify-center text-right motion-safe:animate-fade-up">
      <p className="font-hand text-[30px] leading-normal md:text-[44px] lg:text-[2.6vw]">שלום {userName},</p>
      <h1 className="-mt-3 whitespace-nowrap pb-[0.1em] text-[38px] font-bold leading-[1.1] text-primary md:-mt-4 md:text-[64px] lg:-mt-[1.1vw] lg:text-[3.8vw]">
        לאן נוסעים היום?
      </h1>
    </header>
  );
}

const card = cn("rounded-[24px] bg-card sm:rounded-[32px] lg:rounded-[1.667vw]", softCard, softShadow);
const sectionTitle = "text-[24px] font-bold leading-tight md:text-[30px] lg:text-[1.667vw]";

export function HomePage({ points, lessons: allLessons, steps, progress, access, stepHref, onEarn }: HomePageProps) {
  // Laws past the child's own opening schedule are closed: no link, and the days until each one opens.
  const lessons: HomeLesson[] = allLessons.map((l) =>
    l.number <= access.open
      ? l
      : { ...l, href: undefined, opensInDays: access.nextInDays == null ? undefined : access.nextInDays + 7 * (l.number - access.open - 1) },
  );
  const built = lessons.filter((l) => l.href);
  // Where the child is now; and the newest law opened to them, if it's a different one they haven't finished.
  const current = built.find((l) => l.number === progress.lesson) ?? built[built.length - 1];
  const latest = lessons[access.open - 1];
  const newLaw = latest?.href && latest.number !== current.number && !progress.done.includes(latest.number) ? latest : undefined;
  const currentIsNew = access.signedUp && access.open > 1 && current.number === access.open;
  const fresh = progress.lesson === 1 && progress.step === 0 && progress.done.length === 0;
  const stepIndex = current.number === progress.lesson ? progress.step : 0;
  const doneCount = progress.done.length;
  const newest = buildThreads(loadStored())[0];
  const upcoming = lessons.find((l) => !l.href);

  return (
    <div className="flex flex-col gap-8 px-4 pb-12 pt-6 md:gap-10 md:px-8 md:pt-10 lg:gap-[2.2vw] lg:px-[3.5vw] lg:pb-[3vw] lg:pt-[2.6vw]">
      {/* a law that just opened, when the child is still in the middle of an earlier one */}
      {newLaw && <NewLawBanner lesson={newLaw} href={stepHref(newLaw.number, 0)} />}

      {/* 1 + 2: continue, and the two counters */}
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.75fr_1fr] lg:gap-[1.667vw]">
        <ContinueCard
          lesson={current}
          steps={steps}
          stepIndex={stepIndex}
          fresh={fresh}
          isNew={currentIsNew}
          href={stepHref(current.number, stepIndex)}
        />
        <div className="grid grid-cols-2 gap-4 md:gap-6 lg:grid-cols-1 lg:gap-[1.667vw]">
          <div className={cn(card, "flex flex-col justify-between gap-2 bg-brand-sun/45 p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] md:p-7 lg:gap-[0.5vw] lg:p-[1.667vw]")}>
            <p className="text-[16px] md:text-[22px] lg:text-[1.25vw]">החלזונות שלי</p>
            <div dir="ltr" className="flex items-center justify-end gap-2 lg:gap-[0.6vw]">
              <span className="text-[44px] font-bold leading-none md:text-[64px] lg:text-[3.8vw]">{points}</span>
              <img src={SNAIL_SRC} alt="" className="w-[44px] md:w-[64px] lg:w-[3.6vw]" />
            </div>
            <p className="text-[14px] opacity-80 md:text-[18px] lg:text-[0.99vw]">על כל שלב והצלחה</p>
          </div>
          <div className={cn(card, "flex flex-col justify-between gap-2 p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:140ms] md:p-7 lg:gap-[0.5vw] lg:p-[1.667vw]")}>
            <p className="text-[16px] md:text-[22px] lg:text-[1.25vw]">חוקים שסיימתי</p>
            <p className="leading-none">
              <span className="text-[44px] font-bold text-primary md:text-[64px] lg:text-[3.8vw]">{doneCount}</span>
              <span className="text-[20px] md:text-[28px] lg:text-[1.667vw]"> מתוך {lessons.length}</span>
            </p>
            <div className="h-2.5 overflow-hidden rounded-full bg-progress-track md:h-3 lg:h-[0.625vw]" role="presentation">
              <div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(doneCount / lessons.length) * 100}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* everything for the law the child is on this week */}
      <WeekLaw lesson={current} onEarn={onEarn} />

      {/* 3: the road of all the laws */}
      <section aria-labelledby="road-title" className="motion-safe:animate-fade-up motion-safe:[animation-delay:200ms]">
        <div className="mb-3 flex items-baseline justify-between gap-4 md:mb-4 lg:mb-[1vw]">
          <h2 id="road-title" className={sectionTitle}>המסלול שלי</h2>
          <a href="#lessons" className="rounded-full text-[16px] text-primary underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[20px] lg:text-[1.1vw]">
            לכל השיעורים
          </a>
        </div>
        <LawRoad lessons={lessons} current={current.number} done={progress.done} />
      </section>

      {/* the signs collected, and the next law to open */}
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.75fr_1fr] lg:gap-[1.667vw]">
        <SignShelf lessons={lessons} done={progress.done} />
        {upcoming && <ComingSoon lesson={upcoming} />}
      </div>

      {/* 4: shortcuts */}
      <section aria-label="קיצורי דרך" className="grid gap-4 md:grid-cols-2 md:gap-6 lg:gap-[1.667vw]">
        <Shortcut
          href={newest ? `${FORUM_HASH}/${encodeURIComponent(newest.id)}` : FORUM_HASH}
          icon={<ForumIcon className="size-full" />}
          kicker="שאלה חדשה בפורום"
          title={newest?.title ?? "פורום לילדים"}
          delay={260}
        />
        <Shortcut
          href="#lessons"
          icon={<LessonsIcon className="size-[66%]" />}
          kicker="כל השיעורים"
          title={`${built.length} חוקים פתוחים לך`}
          delay={320}
        />
      </section>
    </div>
  );
}

/** The law the child stopped at: its picture, name, the five steps with the current one marked, and the way back in. */
function ContinueCard({
  lesson,
  steps,
  stepIndex,
  fresh,
  isNew,
  href,
}: {
  lesson: HomeLesson;
  steps: string[];
  stepIndex: number;
  fresh: boolean;
  /** The law the child is on is also the one that just opened: one card says both. */
  isNew: boolean;
  href: string;
}) {
  return (
    <article className={cn(card, "grid gap-4 p-2 motion-safe:animate-fade-up sm:p-3 md:grid-cols-[1.15fr_1fr] md:gap-6 lg:gap-[1.667vw] lg:p-[0.833vw]")}>
      {lesson.image && (
        <a href={href} tabIndex={-1} aria-hidden="true" className="group relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-surface sm:rounded-[24px] md:self-center lg:rounded-[1.25vw]">
          <img src={lesson.image.src} alt="" className="size-full object-cover transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.04]" />
          {isNew && <NewBadge />}
        </a>
      )}
      <div className="flex flex-col justify-between gap-5 px-3 pb-3 md:py-3 md:pe-4 md:ps-0 lg:gap-[1.25vw] lg:py-[0.8vw] lg:pe-[1vw]">
        <div className="text-right">
          <p className="text-[15px] md:text-[18px] lg:text-[1.05vw]">{isNew && stepIndex === 0 ? "נפתח לך חוק חדש" : fresh ? "מתחילים את הדרך" : "ממשיכים מאיפה שעצרת"}</p>
          <p className="mt-1 font-hand text-[34px] leading-normal md:text-[44px] lg:text-[2.6vw]">חוק מספר {lesson.number}</p>
          <h2 className="-mt-3 text-[34px] font-bold leading-[1.1] text-primary md:-mt-4 md:text-[44px] lg:-mt-[1.1vw] lg:text-[2.8vw]">{lesson.title}</h2>
        </div>

        <div>
          <p className="text-[15px] md:text-[18px] lg:text-[1.05vw]">
            שלב {stepIndex + 1} מתוך {steps.length}: <strong>{steps[stepIndex]}</strong>
          </p>
          <ol className="mt-2 flex gap-1.5 lg:mt-[0.5vw] lg:gap-[0.36vw]" aria-label="שלבי השיעור">
            {steps.map((name, i) => (
              <li
                key={name}
                title={name}
                aria-label={name}
                aria-current={i === stepIndex ? "step" : undefined}
                className={cn(
                  "h-2.5 flex-1 rounded-full md:h-3 lg:h-[0.57vw]",
                  i < stepIndex ? "bg-primary" : i === stepIndex ? "bg-primary/35" : "bg-progress-track",
                )}
              />
            ))}
          </ol>
        </div>

        <a
          href={href}
          className="group flex w-full items-center justify-between rounded-full bg-brand-sun p-3 text-right transition-[filter,transform] duration-200 hover:brightness-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] md:p-3.5 lg:p-[0.7vw]"
        >
          <span className="ps-3 text-[18px] md:ps-4 md:text-[22px] lg:ps-[0.833vw] lg:text-[1.25vw]">{fresh ? "יוצאים לדרך" : isNew && stepIndex === 0 ? "מתחילים את החוק" : "ממשיכים לנסוע"}</span>
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card md:size-12 lg:size-[2.6vw]">
            <ArrowLeftIcon className="size-6 text-primary transition-transform duration-300 ease-out motion-safe:group-hover:-translate-x-1 lg:size-[1.25vw]" />
          </span>
        </a>
      </div>
    </article>
  );
}

/**
 * All the laws as stops along the lesson road (the same light-blue track and coral line as the steps road):
 * a round picture for each law, coral up to the current one, the snail standing on it.
 * Phones and tablets scroll it sideways and start at the current stop.
 */
function LawRoad({ lessons, current, done }: { lessons: HomeLesson[]; current: number; done: number[] }) {
  const scroller = useRef<HTMLDivElement>(null);
  const currentRef = useRef<HTMLLIElement>(null);
  const reach = ((current - 0.5) / lessons.length) * 100;

  useEffect(() => {
    const box = scroller.current;
    const stop = currentRef.current;
    if (!box || !stop || box.scrollWidth <= box.clientWidth) return;
    const b = box.getBoundingClientRect();
    const r = stop.getBoundingClientRect();
    box.scrollLeft += r.left + r.width / 2 - (b.left + b.width / 2);
  }, []);

  return (
    <div className={cn(card, "overflow-hidden")}>
      <div ref={scroller} className="overflow-x-auto px-4 pb-5 pt-12 [scrollbar-width:thin] md:px-6 md:pt-14 lg:overflow-visible lg:px-[1.4vw] lg:pb-[1.3vw] lg:pt-[3.3vw]">
        <ol className="relative grid min-w-[1100px] grid-cols-[repeat(20,minmax(0,1fr))] lg:min-w-0">
          {/* the track, and the coral line up to the current law (RTL: it grows from the right) */}
          <span aria-hidden="true" className="absolute inset-x-[2.5%] top-[24px] h-2 rounded-full bg-progress-track lg:top-[1.24vw] lg:h-[0.42vw]" />
          <span
            aria-hidden="true"
            className="absolute right-[2.5%] top-[24px] h-2 origin-right rounded-full bg-primary motion-safe:animate-grow-x lg:top-[1.24vw] lg:h-[0.42vw]"
            style={{ width: `${reach - 2.5}%` }}
          />
          {lessons.map((lesson) => (
            <RoadStop
              key={lesson.number}
              lesson={lesson}
              isCurrent={lesson.number === current}
              isDone={done.includes(lesson.number)}
              itemRef={lesson.number === current ? currentRef : undefined}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}

function RoadStop({
  lesson,
  isCurrent,
  isDone,
  itemRef,
}: {
  lesson: HomeLesson;
  isCurrent: boolean;
  isDone: boolean;
  itemRef?: React.Ref<HTMLLIElement>;
}) {
  const { number, title, image, href } = lesson;
  const locked = !href;
  const face = (
    <>
      <span
        className={cn(
          "relative block size-[56px] rounded-full bg-card p-[3px] transition-transform duration-300 lg:size-[2.9vw] lg:p-[0.16vw]",
          isCurrent ? "ring-[3px] ring-primary lg:ring-[0.16vw]" : isDone ? "ring-2 ring-primary/70" : "ring-2 ring-mist/60",
          href && "group-hover:-translate-y-1",
        )}
      >
        {image ? (
          <img src={image.src} alt="" loading="lazy" className={cn("size-full rounded-full object-cover", locked && "opacity-45 grayscale-[0.7]")} />
        ) : (
          <span className="block size-full rounded-full bg-surface" />
        )}
        {isDone && (
          <span className="absolute -bottom-1 -left-1 flex size-5 items-center justify-center rounded-full bg-primary text-primary-foreground lg:size-[1.15vw]">
            <Check className="size-3 lg:size-[0.7vw]" strokeWidth={3.5} />
          </span>
        )}
        {locked && (
          <span className="absolute -bottom-1 -left-1 flex size-5 items-center justify-center rounded-full bg-card text-mist ring-1 ring-mist/50 lg:size-[1.15vw]">
            <Lock className="size-2.5 lg:size-[0.6vw]" strokeWidth={2.6} />
          </span>
        )}
        {isCurrent && (
          <img
            src={SNAIL_SRC}
            alt=""
            className="absolute -top-[38px] left-1/2 w-[40px] -translate-x-1/2 motion-safe:animate-bob lg:-top-[2.15vw] lg:w-[2.3vw]"
          />
        )}
      </span>
      <span className={cn("mt-2 block text-[14px] leading-tight md:text-[15px] lg:mt-[0.5vw] lg:text-[0.83vw]", isCurrent ? "font-bold text-primary" : locked && "opacity-60")}>
        {number}
      </span>
      <span
        className={cn(
          "pointer-events-none absolute top-full z-10 mt-1 whitespace-nowrap rounded-full bg-foreground px-3 py-1 text-[13px] text-card opacity-0 transition-opacity lg:px-[0.7vw] lg:text-[0.78vw]",
          "group-hover:opacity-100 group-focus-visible:opacity-100",
        )}
      >
        {title}
        {locked && lesson.opensInDays != null && ` · בעוד ${lesson.opensInDays} ימים`}
      </span>
    </>
  );

  const label = `חוק מספר ${number}: ${title}${isDone ? " (סיימתי)" : isCurrent ? " (אני כאן)" : locked ? (lesson.opensInDays != null ? ` (נפתח בעוד ${lesson.opensInDays} ימים)` : " (עוד לא נפתח)") : ""}`;

  return (
    <li ref={itemRef} className="relative flex justify-center" aria-current={isCurrent ? "step" : undefined}>
      {href ? (
        <a href={href} aria-label={label} className="group relative flex flex-col items-center rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          {face}
        </a>
      ) : (
        <div role="img" aria-label={label} className="group relative flex flex-col items-center">
          {face}
        </div>
      )}
    </li>
  );
}

/** A soft card with a round icon, a small kicker and a one-line title, leading somewhere. */
function Shortcut({
  href,
  download,
  icon,
  kicker,
  title,
  delay,
}: {
  href: string;
  download?: string;
  icon: React.ReactNode;
  kicker: string;
  title: string;
  delay: number;
}) {
  return (
    <a
      href={href}
      download={download}
      className={cn(
        card,
        "group flex min-w-0 items-center gap-4 p-4 transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] motion-safe:animate-fade-up md:p-5 lg:gap-[1vw] lg:p-[1.25vw]",
      )}
      style={{ animationDelay: `${delay}ms` }}
    >
      <span className="flex size-14 shrink-0 items-center justify-center rounded-full bg-surface text-primary md:size-16 lg:size-[3.4vw]">
        <span className="flex size-[60%] items-center justify-center">{icon}</span>
      </span>
      <span className="min-w-0 flex-1 text-right">
        <span className="block text-[14px] opacity-80 md:text-[16px] lg:text-[0.94vw]">{kicker}</span>
        <span className="mt-0.5 block truncate text-[18px] font-bold md:text-[20px] lg:text-[1.15vw]">{title}</span>
      </span>
      <ArrowLeftIcon className="size-5 shrink-0 text-primary transition-transform duration-300 motion-safe:group-hover:-translate-x-1 lg:size-[1.1vw]" />
    </a>
  );
}

/** One thing to do at home every day this week: a tick for each day (up to today) and a snail for each tick. */
function WeekChallenge({ lesson, text, onEarn }: { lesson: HomeLesson; text: string; onEarn: (key: string) => void }) {
  const today = new Date().getDay();
  const week = weekKey();
  const [days, setDays] = useState(() => loadChallengeDays(lesson.number));
  const toggle = (day: number) => {
    const next = days.includes(day) ? days.filter((d) => d !== day) : [...days, day];
    setDays(next);
    saveChallengeDays(lesson.number, next);
    if (!days.includes(day)) onEarn(`challenge-${week}-${lesson.number}-${day}`);
  };
  const all = days.length === WEEK_DAYS.length;

  return (
    <section aria-labelledby="challenge-title" className={cn(card, "flex flex-col gap-4 p-5 motion-safe:animate-fade-up md:p-7 lg:gap-[1.1vw] lg:p-[1.667vw]")}>
      <div className="flex items-start justify-between gap-4">
        <div className="text-right">
          <p className="text-[15px] md:text-[18px] lg:text-[1.05vw]">אתגר השבוע בבית · חוק {lesson.number}</p>
          <h2 id="challenge-title" className="mt-1 text-[20px] font-bold leading-snug md:text-[26px] lg:text-[1.55vw]">{text}</h2>
        </div>
        <p dir="ltr" className="flex shrink-0 items-center gap-1 rounded-full bg-surface px-3 py-1.5 text-[16px] md:text-[18px] lg:gap-[0.3vw] lg:px-[0.8vw] lg:py-[0.35vw] lg:text-[1.05vw]">
          <span>{days.length}/7</span>
          <img src={SNAIL_SRC} alt="" className="w-6 lg:w-[1.4vw]" />
        </p>
      </div>
      <ul className="grid grid-cols-7 gap-1.5 md:gap-3 lg:gap-[0.7vw]">
        {WEEK_DAYS.map((name, i) => {
          const ticked = days.includes(i);
          const future = i > today;
          return (
            <li key={name}>
              <button
                type="button"
                onClick={() => toggle(i)}
                disabled={future}
                aria-pressed={ticked}
                aria-label={`יום ${name}${ticked ? ", הצלחתי" : ""}`}
                className={cn(
                  "flex w-full flex-col items-center gap-1 rounded-[16px] py-2 text-[15px] transition-[background-color,transform] duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-95 md:rounded-[20px] md:py-3 md:text-[18px] lg:gap-[0.3vw] lg:rounded-[1.05vw] lg:py-[0.65vw] lg:text-[1.05vw]",
                  ticked ? "bg-primary text-primary-foreground" : "bg-surface hover:bg-answer",
                  i === today && !ticked && "ring-2 ring-primary/60",
                  future && "cursor-not-allowed opacity-45 hover:bg-surface",
                )}
              >
                <span>{name}</span>
                <span
                  className={cn(
                    "flex size-7 items-center justify-center rounded-full md:size-8 lg:size-[1.7vw]",
                    ticked ? "bg-card text-primary" : "border-2 border-dashed border-mist",
                  )}
                >
                  {ticked && <Check className="size-4 motion-safe:animate-pop lg:size-[0.95vw]" strokeWidth={3.5} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      <p className="text-[14px] opacity-80 md:text-[16px] lg:text-[0.94vw]" aria-live="polite">
        {all ? "שבוע שלם! אלוף של כביש חברתי" : "הצלחת היום? סמן וי וקבל חילזון"}
      </p>
    </section>
  );
}

/** A short tip from כותב החוק, a different one every day. */
function DailyTip() {
  return (
    <aside aria-label="טיפ מכותב החוק" className={cn(card, "relative flex flex-col justify-center gap-3 overflow-hidden bg-card p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] md:p-7 lg:gap-[0.8vw] lg:p-[1.667vw]")}>
      <p className="flex items-center gap-2 text-[15px] text-primary md:text-[18px] lg:gap-[0.5vw] lg:text-[1.05vw]">
        <Sparkles className="size-5 lg:size-[1.15vw]" strokeWidth={2.2} />
        הטיפ של היום
      </p>
      <p className="font-hand text-[30px] leading-[1.25] md:text-[38px] lg:text-[2.25vw]">{tipOfTheDay()}</p>
      <p className="text-[14px] opacity-80 md:text-[16px] lg:text-[0.94vw]">כותב החוק</p>
    </aside>
  );
}

/**
 * "אוסף התמרורים שלי": a round sign for every law, on a shelf. A finished law's sign is coral and its own;
 * the rest wait as dashed outlines with their number.
 */
function SignShelf({ lessons, done }: { lessons: HomeLesson[]; done: number[] }) {
  return (
    <section aria-labelledby="signs-title" className={cn(card, "p-5 motion-safe:animate-fade-up md:p-7 lg:p-[1.667vw]")}>
      <div className="mb-4 flex items-baseline justify-between gap-4 lg:mb-[1.1vw]">
        <h2 id="signs-title" className={sectionTitle}>אוסף התמרורים שלי</h2>
        <p className="text-[15px] md:text-[18px] lg:text-[1.05vw]">
          {done.length} מתוך {lessons.length}
        </p>
      </div>
      <ul className="grid grid-cols-5 gap-x-2 gap-y-4 md:grid-cols-10 md:gap-x-3 lg:gap-x-[0.6vw] lg:gap-y-[1vw]">
        {lessons.map((l) => {
          const got = done.includes(l.number);
          return (
            <li key={l.number} className="flex flex-col items-center gap-1.5 text-center lg:gap-[0.35vw]" aria-label={`תמרור חוק ${l.number}: ${l.title}${got ? "" : " (עוד לא)"}`}>
              <span
                className={cn(
                  "flex aspect-square w-full max-w-[64px] items-center justify-center rounded-full text-[20px] font-bold md:text-[22px] lg:max-w-[3.6vw] lg:text-[1.35vw]",
                  got
                    ? "border-[5px] border-primary bg-card text-foreground shadow-[0_4px_10px_hsl(var(--primary)/0.25)] lg:border-[0.3vw]"
                    : "border-2 border-dashed border-mist text-mist",
                )}
              >
                {l.number}
              </span>
              <span className={cn("line-clamp-2 text-[11px] leading-tight md:text-[12px] lg:text-[0.68vw]", !got && "opacity-45")}>{l.title}</span>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

/** The next law that isn't open to the child yet: its picture and name, and in how many days it opens for them. */
function ComingSoon({ lesson }: { lesson: HomeLesson }) {
  const days = lesson.opensInDays;
  const when = days == null ? "נפתח אחרי ההרשמה" : days === 1 ? "נפתח לך מחר!" : `נפתח לך בעוד ${days} ימים`;
  return (
    <aside aria-label="החוק הבא" className={cn(card, "flex flex-col gap-3 p-2 motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] sm:p-3 lg:gap-[0.6vw] lg:p-[0.833vw]")}>
      {lesson.image && (
        <div className="relative aspect-[16/9] overflow-hidden rounded-[16px] bg-surface sm:rounded-[24px] lg:rounded-[1.25vw]">
          <img src={lesson.image.src} alt={lesson.image.alt} loading="lazy" className="size-full object-cover" />
          <span className="absolute right-3 top-3 rounded-full bg-brand-sun px-3 py-1 text-[14px] font-bold md:text-[16px] lg:right-[0.8vw] lg:top-[0.8vw] lg:px-[0.8vw] lg:py-[0.3vw] lg:text-[0.94vw]">
            {when}
          </span>
        </div>
      )}
      <div className="px-3 pb-2 text-right lg:px-[0.8vw] lg:pb-[0.5vw]">
        <p className="font-hand text-[30px] leading-normal md:text-[38px] lg:text-[2.1vw]">חוק מספר {lesson.number}</p>
        <h2 className="-mt-2.5 text-[26px] font-bold leading-tight text-primary md:-mt-3 md:text-[32px] lg:-mt-[0.8vw] lg:text-[1.9vw]">{lesson.title}</h2>
        <p className="mt-1 text-[15px] md:text-[18px] lg:mt-[0.3vw] lg:text-[1.05vw]">כל שבוע נפתח לך חוק חדש</p>
      </div>
    </aside>
  );
}

/**
 * "כל מה שצריך לחוק": one band with everything for the law the child is on:
 * its video, the rule in short with the tip of the day, the sheet to print, and the challenge at home.
 */
function WeekLaw({ lesson, onEarn }: { lesson: HomeLesson; onEarn: (key: string) => void }) {
  const { week, sheet } = lesson;
  const challenge = CHALLENGES[lesson.number];
  return (
    <section
      aria-labelledby="week-law-title"
      className="rounded-[28px] bg-surface p-3 motion-safe:animate-fade-up motion-safe:[animation-delay:120ms] sm:rounded-[40px] sm:p-5 md:p-6 lg:rounded-[2.2vw] lg:p-[1.667vw]"
    >
      <header className="mb-4 px-2 text-right md:mb-5 lg:mb-[1.25vw] lg:px-[0.5vw]">
        <p className="font-hand text-[30px] leading-normal md:text-[40px] lg:text-[2.4vw]">כל מה שצריך לחוק</p>
        <h2 id="week-law-title" className="-mt-2.5 text-[28px] font-bold leading-tight text-primary md:-mt-3 md:text-[40px] lg:-mt-[0.9vw] lg:text-[2.5vw]">
          חוק {lesson.number}: {lesson.title}
        </h2>
      </header>

      <div className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-[1.35fr_1fr_0.75fr] lg:gap-[1.25vw]">
        {week?.video && (
          <div className={cn(card, "flex flex-col gap-3 p-2 sm:p-3 md:col-span-2 lg:col-span-1 lg:gap-[0.6vw] lg:p-[0.833vw]")}>
            <div className="relative aspect-video overflow-hidden rounded-[16px] bg-foreground sm:rounded-[24px] lg:rounded-[1.25vw]">
              <LessonVideo src={week.video.src} poster={week.video.poster} title={week.video.title} />
            </div>
            <p className="px-2 pb-1 text-[15px] md:text-[18px] lg:px-[0.5vw] lg:pb-[0.3vw] lg:text-[1.05vw]">
              <strong>הסרטון של החוק.</strong> רוצים לראות שוב? אפשר כאן.
            </p>
          </div>
        )}

        <div className="flex flex-col gap-4 md:gap-5 lg:gap-[1.25vw]">
          {week?.rule && (
            <div className={cn(card, "flex-1 p-5 text-right md:p-6 lg:p-[1.4vw]")}>
              <h3 className="text-[18px] font-bold md:text-[22px] lg:text-[1.3vw]">בכביש החברתי:</h3>
              <div className="mt-2 text-[16px] leading-relaxed md:text-[18px] lg:mt-[0.5vw] lg:text-[1.05vw]">{week.rule}</div>
            </div>
          )}
          <DailyTip />
        </div>

        {sheet && (
          <a
            href={sheet.href}
            download={sheet.name}
            className={cn(
              card,
              "group flex flex-col gap-3 p-2 transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-3 lg:gap-[0.6vw] lg:p-[0.833vw]",
            )}
          >
            <div className="flex aspect-[3/4] items-center justify-center overflow-hidden rounded-[16px] bg-background p-3 sm:rounded-[24px] lg:rounded-[1.25vw] lg:p-[0.8vw] max-md:aspect-[4/3]">
              <img src={sheet.image.src} alt={sheet.image.alt} loading="lazy" className="max-h-full max-w-full rotate-[-2deg] object-contain shadow-[0_6px_18px_hsl(var(--mist)/0.6)] transition-transform duration-300 group-hover:rotate-0" />
            </div>
            <span className="flex items-center justify-between gap-3 px-2 pb-1 lg:px-[0.5vw] lg:pb-[0.3vw]">
              <span className="text-right">
                <span className="block text-[14px] opacity-80 md:text-[16px] lg:text-[0.94vw]">יישום בבית</span>
                <span className="block text-[17px] font-bold md:text-[19px] lg:text-[1.1vw]">דף להדפסה</span>
              </span>
              <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-brand-sun text-primary md:size-12 lg:size-[2.6vw]">
                <Download className="size-5 lg:size-[1.2vw]" strokeWidth={2.4} />
              </span>
            </span>
          </a>
        )}

        {challenge && (
          <div className="md:col-span-2 lg:col-span-3">
            <WeekChallenge key={lesson.number} lesson={lesson} text={challenge} onEarn={onEarn} />
          </div>
        )}
      </div>
    </section>
  );
}

/** "חדש!" sticker on a law's picture. */
function NewBadge() {
  return (
    <span className="absolute right-3 top-3 rounded-full bg-brand-sun px-3 py-1 text-[14px] font-bold shadow-sm md:text-[16px] lg:right-[0.8vw] lg:top-[0.8vw] lg:px-[0.8vw] lg:py-[0.3vw] lg:text-[0.94vw]">
      חדש! נפתח לך השבוע
    </span>
  );
}

/** A law that just opened for the child while they're still in an earlier one: a yellow strip that leads to it. */
function NewLawBanner({ lesson, href }: { lesson: HomeLesson; href: string }) {
  return (
    <a
      href={href}
      className={cn(
        card,
        "group flex items-center gap-4 bg-brand-sun/45 p-2 pe-4 transition-transform duration-300 ease-out hover:-translate-y-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-safe:animate-fade-up sm:p-3 sm:pe-5 md:gap-6 lg:gap-[1.25vw] lg:p-[0.833vw] lg:pe-[1.4vw]",
      )}
    >
      {lesson.image && (
        <span className="block aspect-[4/3] w-[110px] shrink-0 overflow-hidden rounded-[16px] md:w-[180px] md:rounded-[20px] lg:w-[11vw] lg:rounded-[1.05vw]">
          <img src={lesson.image.src} alt="" className="size-full object-cover" />
        </span>
      )}
      <span className="min-w-0 flex-1 text-right">
        <span className="block text-[14px] font-bold text-primary md:text-[18px] lg:text-[1.05vw]">חדש! נפתח לך השבוע</span>
        <span className="block font-hand text-[26px] leading-normal md:text-[36px] lg:text-[2.1vw]">חוק מספר {lesson.number}</span>
        <span className="-mt-2 block text-[22px] font-bold leading-tight md:-mt-3 md:text-[32px] lg:-mt-[0.75vw] lg:text-[2vw]">{lesson.title}</span>
      </span>
      <span className="max-md:hidden text-[18px] lg:text-[1.15vw]">אפשר להתחיל כשתסיים את החוק הנוכחי, או כבר עכשיו</span>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card md:size-12 lg:size-[2.6vw]">
        <ArrowLeftIcon className="size-6 text-primary transition-transform duration-300 ease-out motion-safe:group-hover:-translate-x-1 lg:size-[1.25vw]" />
      </span>
    </a>
  );
}
