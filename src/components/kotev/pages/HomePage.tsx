import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Download, Gift, Sparkles } from "lucide-react";

import { cn } from "@/lib/utils";
import { loadChallengeDays, loadOpenedSurprises, saveChallengeDays, saveOpenedSurprise, weekKey, type Access, type Progress } from "@/lib/progress";
import { CHALLENGES, WEEK_DAYS, tipOfTheDay } from "@/home/homeContent";
import { buildThreads, loadStored, FORUM_HASH } from "@/forum/forumData";
import { ArrowLeftIcon, ForumIcon } from "../icons";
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

export function HomePage({ lessons: allLessons, steps, progress, access, stepHref, onEarn }: HomePageProps) {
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
  const upcoming = lessons.find((l) => !l.href);

  return (
    <div className="flex flex-col gap-8 px-4 pb-12 pt-6 md:gap-10 md:px-8 md:pt-10 lg:gap-[2.2vw] lg:px-[3.5vw] lg:pb-[3vw] lg:pt-[2.6vw]">
      {/* a law that just opened, when the child is still in the middle of an earlier one */}
      {newLaw && <NewLawBanner lesson={newLaw} href={stepHref(newLaw.number, 0)} />}

      {/* where I am, and a surprise waiting */}
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.75fr_1fr] lg:gap-[1.667vw]">
        <ContinueCard
          lesson={current}
          steps={steps}
          stepIndex={stepIndex}
          fresh={fresh}
          isNew={currentIsNew}
          href={stepHref(current.number, stepIndex)}
        />
        <SurpriseCard done={progress.done} current={current} lessons={lessons} onEarn={onEarn} />
      </div>

      {/* everything for the law the child is on this week */}
      <WeekLaw lesson={current} onEarn={onEarn} />

      {/* the kids' forum, and the next law to open */}
      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.75fr_1fr] lg:gap-[1.667vw]">
        <Community />
        {upcoming && <ComingSoon lesson={upcoming} />}
      </div>

      {/* everything opened so far, to go back to any time */}
      <Library lessons={built} stepHref={stepHref} />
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

/* ---------- a surprise for every law finished ---------- */

const BONUS_SNAILS = 3;

/**
 * "יש לך הפתעה!": every law the child finishes leaves a scratch card here. Scratching it (finger or mouse)
 * shows the law's road sign and adds bonus snails. With nothing to scratch, it says where the next one waits.
 */
function SurpriseCard({ done, current, lessons, onEarn }: { done: number[]; current: HomeLesson; lessons: HomeLesson[]; onEarn: (key: string) => void }) {
  const [opened, setOpened] = useState(loadOpenedSurprises);
  const pending = done.find((n) => !opened.includes(n));
  const [revealed, setRevealed] = useState<number | null>(null);
  const shown = revealed ?? pending;
  const law = shown != null ? lessons.find((l) => l.number === shown) : undefined;

  const reveal = () => {
    if (pending == null) return;
    saveOpenedSurprise(pending);
    for (let i = 1; i <= BONUS_SNAILS; i++) onEarn(`surprise-${pending}-${i}`);
    setRevealed(pending);
    setOpened((o) => [...o, pending]);
  };

  return (
    <section aria-labelledby="surprise-title" className={cn(card, "flex flex-col gap-3 p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] md:p-6 lg:gap-[0.8vw] lg:p-[1.4vw]")}>
      <div className="flex items-center gap-2 lg:gap-[0.5vw]">
        <Gift className="size-6 text-primary lg:size-[1.4vw]" />
        <h2 id="surprise-title" className="text-[20px] font-bold md:text-[24px] lg:text-[1.4vw]">
          {law ? (revealed ? "איזו הפתעה!" : "יש לך הפתעה!") : "ההפתעה הבאה"}
        </h2>
      </div>

      {law ? (
        <>
          <p className="text-[15px] md:text-[18px] lg:text-[1.05vw]">{revealed ? `קיבלת את התמרור של חוק ${law.number}, ועוד ${BONUS_SNAILS} חלזונות!` : `סיימת את חוק ${law.number}. גרדו כאן עם האצבע או העכבר`}</p>
          <ScratchArea key={law.number} done={revealed != null} onDone={reveal}>
            <div className="flex size-full flex-col items-center justify-center gap-2 bg-surface lg:gap-[0.5vw]">
              <span className="flex size-[92px] items-center justify-center rounded-full border-[7px] border-primary bg-card text-[34px] font-bold shadow-[0_6px_16px_hsl(var(--primary)/0.3)] md:size-[110px] lg:size-[6vw] lg:border-[0.4vw] lg:text-[2vw]">
                {law.number}
              </span>
              <span className="text-[18px] font-bold text-primary md:text-[22px] lg:text-[1.3vw]">{law.title}</span>
              <span dir="ltr" className="flex items-center gap-1 text-[16px] font-bold md:text-[18px] lg:text-[1.05vw]">
                +{BONUS_SNAILS}
                <img src={SNAIL_SRC} alt="חלזונות" className="w-7 lg:w-[1.6vw]" />
              </span>
            </div>
          </ScratchArea>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-[16px] border-2 border-dashed border-mist p-5 text-center lg:gap-[0.7vw] lg:rounded-[1vw] lg:p-[1.2vw]">
          <Gift className="size-12 text-mist lg:size-[3vw]" strokeWidth={1.5} />
          <p className="text-[16px] md:text-[19px] lg:text-[1.1vw]">
            בסוף <strong>חוק {current.number}</strong> מחכה לך כרטיס גירוד עם תמרור ועוד {BONUS_SNAILS} חלזונות.
          </p>
        </div>
      )}
    </section>
  );
}

/** A coral cover over the prize; scratching clears it, and past ~45% it opens all the way. */
function ScratchArea({ children, done, onDone }: { children: ReactNode; done: boolean; onDone: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const drawing = useRef(false);
  const finished = useRef(done);

  useEffect(() => {
    const c = canvas.current;
    if (!c || done) return;
    const rect = c.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;
    c.width = rect.width * dpr;
    c.height = rect.height * dpr;
    const ctx = c.getContext("2d")!;
    ctx.scale(dpr, dpr);
    const g = ctx.createLinearGradient(0, 0, rect.width, rect.height);
    g.addColorStop(0, "#EC6F59");
    g.addColorStop(1, "#F49A7B");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, rect.width, rect.height);
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = `bold ${Math.max(18, rect.width / 14)}px Polin, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("גרדו כאן ✨", rect.width / 2, rect.height / 2);
  }, [done]);

  const scratch = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!drawing.current || finished.current) return;
    const c = e.currentTarget;
    const r = c.getBoundingClientRect();
    const ctx = c.getContext("2d")!;
    ctx.globalCompositeOperation = "destination-out";
    ctx.beginPath();
    ctx.arc(e.clientX - r.left, e.clientY - r.top, Math.max(18, r.width / 14), 0, Math.PI * 2);
    ctx.fill();
  };

  const check = () => {
    drawing.current = false;
    const c = canvas.current;
    if (!c || finished.current) return;
    const data = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
    let clear = 0;
    for (let i = 3; i < data.length; i += 4 * 16) if (data[i] === 0) clear++;
    if (clear / (data.length / (4 * 16)) > 0.45) {
      finished.current = true;
      onDone();
    }
  };

  return (
    <div className="relative aspect-[4/3] overflow-hidden rounded-[16px] sm:rounded-[20px] lg:rounded-[1.05vw]">
      {children}
      {!done && (
        <canvas
          ref={canvas}
          aria-label="כרטיס גירוד: גרדו כדי לגלות את ההפתעה"
          role="img"
          className="absolute inset-0 size-full cursor-pointer touch-none"
          onPointerDown={(e) => {
            drawing.current = true;
            e.currentTarget.setPointerCapture(e.pointerId);
            scratch(e);
          }}
          onPointerMove={scratch}
          onPointerUp={check}
          onPointerCancel={check}
        />
      )}
      {!done && (
        <button type="button" onClick={onDone} className="absolute bottom-2 left-2 rounded-full bg-card/90 px-3 py-1 text-[13px] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring lg:text-[0.75vw]">
          לגלות בלי לגרד
        </button>
      )}
    </div>
  );
}

/* ---------- community ---------- */

/** The kids' forum: the newest question, and one still waiting for an answer. */
function Community() {
  const threads = buildThreads(loadStored());
  const newest = threads[0];
  const waiting = [...threads].sort((a, b) => a.replies.length - b.replies.length).find((t) => t.id !== newest?.id);
  const href = (id: string) => `${FORUM_HASH}/${encodeURIComponent(id)}`;
  return (
    <section aria-labelledby="community-title" className={cn(card, "flex flex-col gap-4 p-5 motion-safe:animate-fade-up md:p-7 lg:gap-[1vw] lg:p-[1.667vw]")}>
      <div className="flex items-baseline justify-between gap-4">
        <h2 id="community-title" className={cn(sectionTitle, "flex items-center gap-2 lg:gap-[0.5vw]")}>
          <ForumIcon className="size-7 text-primary lg:size-[1.7vw]" />
          מה קורה בפורום
        </h2>
        <a href={FORUM_HASH} className="text-[16px] text-primary underline-offset-4 hover:underline md:text-[19px] lg:text-[1.05vw]">לפורום</a>
      </div>
      <div className="grid gap-3 md:grid-cols-2 lg:gap-[0.8vw]">
        {newest && (
          <a href={href(newest.id)} className="group flex flex-col gap-1 rounded-[16px] bg-surface p-4 transition-colors hover:bg-answer lg:rounded-[1vw] lg:p-[1vw]">
            <span className="text-[14px] opacity-80 md:text-[16px] lg:text-[0.9vw]">שאלה חדשה</span>
            <span className="text-[17px] font-bold leading-snug md:text-[19px] lg:text-[1.1vw]">{newest.title}</span>
            <span className="mt-auto pt-1 text-[14px] text-primary md:text-[16px] lg:text-[0.9vw]">{newest.replies.length} תשובות</span>
          </a>
        )}
        {waiting && (
          <a href={href(waiting.id)} className="group flex flex-col gap-1 rounded-[16px] bg-brand-sun/45 p-4 transition-[filter] hover:brightness-[1.02] lg:rounded-[1vw] lg:p-[1vw]">
            <span className="text-[14px] font-bold md:text-[16px] lg:text-[0.9vw]">ילד צריך עזרה. תעזור לו?</span>
            <span className="text-[17px] font-bold leading-snug md:text-[19px] lg:text-[1.1vw]">{waiting.title}</span>
            <span className="mt-auto flex items-center gap-1 pt-1 text-[14px] text-primary md:text-[16px] lg:text-[0.9vw]">
              לענות ולקבל חילזון
              <ArrowLeftIcon className="size-4 transition-transform motion-safe:group-hover:-translate-x-1 lg:size-[0.9vw]" />
            </span>
          </a>
        )}
      </div>
    </section>
  );
}

/* ---------- everything opened so far ---------- */

/** Every law open to the child, with a way straight back to its game, videos, practice and sheet. */
function Library({ lessons, stepHref }: { lessons: HomeLesson[]; stepHref: (lesson: number, step: number) => string }) {
  const chip = "rounded-full bg-surface px-3 py-1.5 text-[14px] transition-colors hover:bg-answer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[16px] lg:px-[0.7vw] lg:py-[0.35vw] lg:text-[0.9vw]";
  return (
    <section aria-labelledby="library-title" className="motion-safe:animate-fade-up">
      <div className="mb-3 flex items-baseline justify-between gap-4 md:mb-4 lg:mb-[1vw]">
        <h2 id="library-title" className={sectionTitle}>כל מה שנפתח לי</h2>
        <a href="#lessons" className="text-[16px] text-primary underline-offset-4 hover:underline md:text-[19px] lg:text-[1.05vw]">לכל השיעורים</a>
      </div>
      <ul className="grid gap-4 md:grid-cols-2 md:gap-5 lg:grid-cols-3 lg:gap-[1.25vw]">
        {lessons.map((l) => (
          <li key={l.number} className={cn(card, "flex gap-3 p-2 sm:p-3 lg:gap-[0.8vw] lg:p-[0.7vw]")}>
            <a href={stepHref(l.number, 0)} className="block aspect-square w-[96px] shrink-0 overflow-hidden rounded-[14px] md:w-[110px] lg:w-[6.4vw] lg:rounded-[0.9vw]" aria-label={`חוק ${l.number}: ${l.title}`}>
              {l.image && <img src={l.image.src} alt="" loading="lazy" className="size-full object-cover" />}
            </a>
            <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 text-right lg:gap-[0.45vw]">
              <p className="truncate text-[18px] font-bold md:text-[20px] lg:text-[1.15vw]">
                <span className="text-primary">חוק {l.number}:</span> {l.title}
              </p>
              <div className="flex flex-wrap gap-1.5 lg:gap-[0.35vw]">
                <a href={stepHref(l.number, 1)} className={chip}>משחק נהיגה</a>
                <a href={stepHref(l.number, 2)} className={chip}>סרטונים</a>
                <a href={stepHref(l.number, 3)} className={chip}>תרגול</a>
                {l.sheet && (
                  <a href={l.sheet.href} download={l.sheet.name} className={cn(chip, "inline-flex items-center gap-1")}>
                    <Download className="size-3.5 lg:size-[0.8vw]" />
                    דף להדפסה
                  </a>
                )}
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
