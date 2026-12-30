import { useCallback, useEffect, useRef, useState, type ComponentType, type ReactNode } from "react";
import { Check, ChevronDown, ChevronLeft, ChevronRight, CircleHelp, Flag, Gamepad2, LayoutGrid, Lock, Play, Printer, Signpost, Tag, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { SidebarShape } from "../AppSidebar";
import { LessonProgress } from "../LessonProgress";
import { ArrowLeftIcon, KotevLogo } from "../icons";

/*
 * The home page for visitors who haven't bought access yet: a sales page for parents.
 *
 * Big idea: the page is a drive through the system itself. It wears the app's own shell
 * (the blue rail, the rounded sheet, the road band on top), and the road in the band has a
 * stop for each part of the page, with the snail driving along as the parent scrolls.
 * Each section takes a shape from the road: a two-lane road for the method, the real lesson
 * road for the tour, a road map of the 20 laws, the social licence, and the price as road signs.
 *
 * Sizes follow the app: px on phones/tablets, vw on desktop (vw = px / 19.2 from the 1920 frame).
 */

export const PRICE = 150;
export const FULL_PRICE = 200;

type SalesLesson = { number: number; title: string; image?: { src: string; alt: string } };

type SalesPageProps = {
  lessons: SalesLesson[];
  /** Where the free first law starts. */
  trialHref: string;
  /** Opens the purchase window. */
  joinOpen: boolean;
  onJoinOpenChange: (open: boolean) => void;
  /** Demo: enter as a child who bought access (until payments are connected). */
  onDemoLogin: () => void;
};

/* The stops of the page's road, in order. */
const STOPS = [
  { id: "sales-start", label: "יוצאים לדרך", nav: "התחלה", icon: Flag },
  { id: "sales-method", label: "השיטה", nav: "השיטה", icon: Signpost },
  { id: "sales-tour", label: "סיור במשחק", nav: "סיור במשחק", icon: Gamepad2 },
  { id: "sales-inside", label: "מה במערכת", nav: "מה במערכת", icon: LayoutGrid },
  { id: "sales-price", label: "מחיר", nav: "מחיר", icon: Tag },
  { id: "sales-faq", label: "שאלות", nav: "שאלות", icon: CircleHelp },
] as const;

const pad = "px-5 md:px-14 lg:px-[5.385vw]";
const h2 = "text-balance text-[32px] font-bold leading-[1.12] md:text-[44px] lg:text-[2.6vw]";
const kicker = "font-hand text-[28px] leading-none md:text-[34px] lg:text-[1.9vw]";
const body = "text-[17px] leading-relaxed md:text-[20px] lg:text-[1.1vw]";
const card = "rounded-[28px] bg-card shadow-[3px_9px_24px_0_hsl(var(--mist)/0.35)] lg:rounded-[1.6vw]";
const MOCK = "./assets/mockups/";

/** Scroll to a section without touching the address (the address picks the page in this app). */
function scrollToId(id: string) {
  document.getElementById(id)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/** Which stop the parent is at, and how far along the road to the next one (0–1). */
function useRoadPosition() {
  const [pos, setPos] = useState({ index: 0, progress: 0 });
  useEffect(() => {
    let frame = 0;
    const measure = () => {
      frame = 0;
      const y = window.scrollY + window.innerHeight * 0.35;
      const tops = STOPS.map((s) => document.getElementById(s.id)?.offsetTop ?? 0);
      let index = 0;
      tops.forEach((t, i) => {
        if (y >= t) index = i;
      });
      const next = tops[index + 1] ?? document.documentElement.scrollHeight;
      const progress = Math.max(0, Math.min(1, (y - tops[index]) / Math.max(1, next - tops[index])));
      setPos({ index, progress: index === STOPS.length - 1 ? 0 : progress });
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(measure);
    };
    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);
  return pos;
}

/* ---------- buttons, in the app's own style ---------- */

/** The app's main action: a yellow pill with a white arrow circle. */
function BuyButton({ onClick, className, label = `לרכישה במחיר השקה · ${PRICE} ₪` }: { onClick: () => void; className?: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group inline-flex items-center justify-between gap-4 whitespace-nowrap rounded-full bg-brand-sun py-2 pe-2 ps-6 text-[18px] font-bold text-foreground shadow-[0_10px_24px_-10px_hsl(var(--brand-sun))] transition-[filter,transform] hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:text-[20px] lg:gap-[1vw] lg:py-[0.45vw] lg:pe-[0.45vw] lg:ps-[1.5vw] lg:text-[1.1vw]",
        className,
      )}
    >
      <span>{label}</span>
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card md:size-12 lg:size-[2.7vw]">
        <ArrowLeftIcon className="size-6 text-primary transition-transform duration-300 motion-safe:group-hover:-translate-x-1 lg:size-[1.4vw]" />
      </span>
    </button>
  );
}

function TrialLink({ href, className, label = "להתנסות בחוק הראשון בחינם" }: { href: string; className?: string; label?: string }) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground/80 px-6 py-3.5 text-[17px] font-bold transition-colors hover:bg-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:text-[19px] lg:px-[1.5vw] lg:py-[0.85vw] lg:text-[1.05vw]",
        className,
      )}
    >
      <Play className="size-5 lg:size-[1.1vw]" />
      {label}
    </a>
  );
}

/* ---------- device mockups: real screens of the system ---------- */

function Laptop({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <figure className={cn("relative", className)}>
      <div className="rounded-t-[18px] bg-[#1f2a33] p-[2.2%] pb-[2.6%] shadow-[0_30px_70px_hsl(var(--mist)/0.75)]">
        <img src={MOCK + src} alt={alt} loading={eager ? "eager" : "lazy"} className="block aspect-[16/10] w-full rounded-[6px] bg-surface object-cover object-top" />
      </div>
      <div aria-hidden="true" className="relative -mx-[6%] h-[14px] rounded-b-[18px] bg-gradient-to-b from-[#d9e3e8] to-[#aebdc6] md:h-[18px]">
        <span className="absolute left-1/2 top-0 h-[5px] w-[16%] -translate-x-1/2 rounded-b-[8px] bg-[#97a8b2]" />
      </div>
    </figure>
  );
}

function Phone({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <figure className={cn("relative rounded-[13%/6%] bg-[#1f2a33] p-[3.2%] shadow-[0_24px_50px_hsl(var(--foreground)/0.28)]", className)}>
      <img src={MOCK + src} alt={alt} loading={eager ? "eager" : "lazy"} className="block aspect-[390/844] w-full rounded-[10%/4.6%] bg-surface object-cover object-top" />
      <span aria-hidden="true" className="absolute left-1/2 top-[3.2%] h-[2.6%] w-[30%] -translate-x-1/2 rounded-b-[12px] bg-[#1f2a33]" />
    </figure>
  );
}

/* ---------- the page ---------- */

export function SalesPage({ lessons, trialHref, joinOpen, onJoinOpenChange, onDemoLogin }: SalesPageProps) {
  const openJoin = () => onJoinOpenChange(true);
  const road = useRoadPosition();

  return (
    <div dir="rtl" className="min-h-dvh w-full bg-sidebar font-sans text-foreground lg:flex lg:[--banner-h:7.6vw]">
      <Rail active={road.index} trialHref={trialHref} onLogin={openJoin} />
      <PhoneHeader onLogin={openJoin} />

      <div className="min-w-0 flex-1 bg-background md:rounded-tr-[64px] lg:rounded-tr-[5.938vw]">
        <RoadBand road={road} onJoin={openJoin} />
        <main>
          <Hero onJoin={openJoin} trialHref={trialHref} />
          <Moments />
          <Method />
          <Tour />
          <Licence />
          <Screens />
          <LawMap lessons={lessons} trialHref={trialHref} />
          <Founder />
          <Price onJoin={openJoin} />
          <Faq />
          <Finish onJoin={openJoin} trialHref={trialHref} />
        </main>
      </div>

      <PhoneBar onJoin={openJoin} trialHref={trialHref} />
      {joinOpen && <JoinDialog onClose={() => onJoinOpenChange(false)} onDemoLogin={onDemoLogin} />}
    </div>
  );
}

/* ---------- the shell: rail, band, phone bars ---------- */

const pill =
  "group/pill flex w-[calc(var(--rail)*0.79323)] items-center justify-between rounded-full bg-sidebar-accent py-[calc(var(--rail)*0.03008)] pe-[calc(var(--rail)*0.03008)] ps-[calc(var(--rail)*0.06015)] text-[length:calc(var(--rail)*0.07519)] leading-none text-sidebar-foreground transition-[background-color,transform] duration-200 hover:bg-card/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function RailPill({ label, icon: Icon, active, onClick, href }: { label: string; icon: ComponentType<{ className?: string }>; active?: boolean; onClick?: () => void; href?: string }) {
  const inner = (
    <>
      <span>{label}</span>
      <span className="flex size-[calc(var(--rail)*0.13534)] shrink-0 items-center justify-center">
        <Icon className="size-[calc(var(--rail)*0.085)] text-primary transition-transform duration-200 group-hover/pill:scale-110" />
      </span>
    </>
  );
  return href ? (
    <a href={href} className={pill}>
      {inner}
    </a>
  ) : (
    <button type="button" onClick={onClick} aria-current={active ? "location" : undefined} className={cn(pill, active && "bg-card hover:bg-card")}>
      {inner}
    </button>
  );
}

/** Desktop: the app's rail, with the page's stops in place of the app's pages. */
function Rail({ active, trialHref, onLogin }: { active: number; trialHref: string; onLogin: () => void }) {
  return (
    <aside className="sticky top-0 hidden h-[100vh] w-[var(--rail)] shrink-0 flex-col items-center overflow-hidden bg-sidebar text-sidebar-foreground [--rail:max(13.854vw,24.63vh)] lg:flex">
      <SidebarShape />
      <div className="relative flex h-full flex-col items-center">
        <div className="grow-[50]" />
        <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })} aria-label="כותב החוק - לראש העמוד" className="shrink-0">
          <KotevLogo className="h-auto w-[calc(var(--rail)*0.37970)]" />
        </button>
        <div className="grow-[60]" />
        <div className="flex w-[calc(var(--rail)*0.7)] flex-col items-center text-center">
          <img src="./assets/snail.png" alt="" className="w-[calc(var(--rail)*0.24)] motion-safe:animate-bob" />
          <p className="mt-[calc(var(--rail)*0.03)] text-[length:calc(var(--rail)*0.115)] font-bold leading-[1.1]">שלום הורים</p>
          <p className="mt-[calc(var(--rail)*0.02)] text-[length:calc(var(--rail)*0.058)] leading-snug">איזה כיף שאתם כאן! 👋</p>
        </div>
        <div className="grow-[70]" />
        <nav aria-label="ניווט בעמוד" className="flex grow-[160] flex-col justify-between">
          <RailPill label="התנסות בחינם" icon={Play} href={trialHref} />
          {STOPS.slice(1).map((s, i) => (
            <RailPill key={s.id} label={s.nav} icon={s.icon} active={active === i + 1} onClick={() => scrollToId(s.id)} />
          ))}
        </nav>
        <div className="grow-[50]" />
        <button type="button" onClick={onLogin} className="text-[length:calc(var(--rail)*0.06)] underline-offset-4 hover:underline">
          כבר רכשתם? כניסה
        </button>
        <div className="grow-[40]" />
      </div>
    </aside>
  );
}

/** Desktop: the app's top band, sticky. Its road has a stop per section, and the snail drives as you scroll. */
function RoadBand({ road, onJoin }: { road: { index: number; progress: number }; onJoin: () => void }) {
  return (
    <div className="sticky top-0 z-30 hidden items-center gap-[3vw] rounded-bl-[5.677vw] rounded-tr-[5.885vw] bg-surface px-[5.385vw] py-[1vw] lg:flex lg:h-[var(--banner-h)]">
      <nav aria-label="הדרך בעמוד" className="min-w-0 flex-1">
        <LessonProgress
          steps={STOPS.map((s) => s.label)}
          current={road.index}
          progress={road.progress}
          onStepSelect={(i) => scrollToId(STOPS[i].id)}
          className="lg:[--snail:2.2vw] lg:[--gap:0.55vw] lg:[--label:1.45vw] lg:[--tail:0.35vw]"
        />
      </nav>
      <BuyButton onClick={onJoin} label={`לרכישה · ${PRICE} ₪`} className="shrink-0" />
    </div>
  );
}

/** Phones and tablets: the rail's color on top, with the logo. */
function PhoneHeader({ onLogin }: { onLogin: () => void }) {
  return (
    <header className="flex h-20 items-center justify-between bg-sidebar px-5 md:h-24 md:px-8 lg:hidden">
      <KotevLogo className="h-11 w-auto md:h-14" />
      <button type="button" onClick={onLogin} className="rounded-full bg-sidebar-accent px-4 py-2 text-[16px]">
        כבר רכשתם? כניסה
      </button>
    </header>
  );
}

/** Phones and tablets: the app's bottom bar, with the trial and the purchase. */
function PhoneBar({ onJoin, trialHref }: { onJoin: () => void; trialHref: string }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 flex items-center gap-3 rounded-t-[28px] bg-sidebar px-4 pb-[calc(12px+env(safe-area-inset-bottom))] pt-3 shadow-[0_-6px_24px_rgba(40,107,133,0.14)] before:pointer-events-none before:absolute before:inset-0 before:rounded-t-[28px] before:bg-sidebar-shape/[0.13] before:content-[''] lg:hidden">
      <a href={trialHref} className="relative flex flex-col items-center gap-0.5 px-2 text-[14px] leading-none">
        <span className="flex h-9 w-12 items-center justify-center rounded-full bg-card/50">
          <Play className="size-5 text-primary" />
        </span>
        חוק 1 בחינם
      </a>
      <BuyButton onClick={onJoin} className="relative flex-1 text-[17px]" label={`לרכישה · ${PRICE} ₪`} />
    </div>
  );
}

/* ---------- 1. start ---------- */

function Hero({ onJoin, trialHref }: { onJoin: () => void; trialHref: string }) {
  return (
    <section id="sales-start" className={cn(pad, "grid scroll-mt-[var(--banner-h)] items-center gap-12 pb-16 pt-10 md:pt-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-[3vw] lg:pb-[4vw] lg:pt-[3.2vw]")}>
      <div className="text-right motion-safe:animate-fade-up">
        <p className={kicker}>שלום הורים,</p>
        <p className="mt-3 inline-flex rounded-full bg-surface px-4 py-1.5 text-[15px] md:text-[16px] lg:text-[0.9vw]">השיטה של רוחי סקיגן, קלינאית תקשורת</p>
        <h1 className="mt-2 text-[40px] font-bold leading-[1.06] md:text-[58px] lg:text-[3.3vw]">
          כמו שיש חוקים בכביש,
          <span className="block text-primary">יש חוקים גם בחברה.</span>
        </h1>
        <p className={cn(body, "mt-5 max-w-[34em] lg:mt-[1.4vw]")}>
          כותב החוק היא מערכת שמלמדת ילדים קודים חברתיים צעד אחר צעד. כל חוק חברתי נשען על חוק שהילד כבר מכיר מהכביש, ועובר דרך משחק נהיגה, סרטונים ותרגול בבית.
        </p>
        <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center lg:mt-[2vw]">
          <BuyButton onClick={onJoin} />
          <TrialLink href={trialHref} />
        </div>
        <p className="mt-4 text-[15px] opacity-80 md:text-[17px] lg:text-[0.95vw]">
          <s className="opacity-70">{FULL_PRICE} ₪</s> · {PRICE} ₪ במחיר השקה · גישה לשנה, בלי חידוש אוטומטי
        </p>
      </div>

      <div className="relative mx-auto w-full max-w-[760px] pb-6 pl-[13%] motion-safe:animate-fade-in-scale">
        <Laptop eager src="d-traffic.webp" alt="משחק הנהיגה של חוק 1 במחשב: מכונית על כביש ותמרור אין כניסה" />
        <Phone eager src="m-practice.webp" alt="מסך התרגול בפלאפון: ילד דופק על דלת סגורה" className="absolute -bottom-2 left-0 w-[27%] rotate-[-4deg]" />
        <div className={cn(card, "absolute -top-7 right-[-6px] rotate-[3deg] px-4 py-3 text-right md:right-[-28px] lg:px-[1vw] lg:py-[0.7vw]")}>
          <p className="text-[13px] font-bold text-primary md:text-[14px] lg:text-[0.8vw]">בכביש התנועה</p>
          <p className="text-[15px] leading-snug md:text-[16px] lg:text-[0.95vw]">אין כניסה? לא נכנסים.</p>
        </div>
        <div className="absolute -bottom-3 right-[8%] rotate-[-2deg] rounded-[18px] bg-brand-sun px-4 py-3 text-right shadow-[3px_9px_24px_0_hsl(var(--mist)/0.35)] lg:px-[1vw] lg:py-[0.7vw]">
          <p className="text-[13px] font-bold md:text-[14px] lg:text-[0.8vw]">בכביש החברתי</p>
          <p className="text-[15px] leading-snug md:text-[16px] lg:text-[0.95vw]">דלת סגורה? דופקים ומחכים.</p>
        </div>
      </div>
    </section>
  );
}

/* Familiar moments, in the system's own pictures, each with the law that answers it. */
const MOMENTS = [
  { img: "door-answer-walk-in.webp", text: "נכנס לחדר של אח בלי לדפוק", law: 1, title: "שמירת פרטיות", alt: "ילד נכנס בדלת פתוחה בלי לדפוק" },
  { img: "join-answer-loud.webp", text: "נדחף לשיחה של אחרים בצעקה", law: 3, title: "הצטרפות לקבוצה", alt: "ילד צועק אל שני ילדים שמדברים" },
  { img: "space-close-1.webp", text: "מתקרב מדי כשהוא מדבר עם חבר", law: 4, title: "מרחב אישי", alt: "ילד מתקרב מאוד לחבר שנרתע" },
  { img: "diary-answer-peek.webp", text: "מציץ ביומן של מישהו אחר", law: 1, title: "שמירת פרטיות", alt: "ילד מרים מחברת עם תמרור אין כניסה" },
];

function Moments() {
  return (
    <section aria-labelledby="moments-title" className="relative overflow-hidden bg-surface py-16 lg:py-[4.5vw]">
      <div className={cn(pad, "grid items-end gap-6 lg:grid-cols-[minmax(0,1fr)_auto]")}>
        <div className="max-w-[46em] text-right">
          <p className={kicker}>מכירים את הרגע הזה?</p>
          <h2 id="moments-title" className={cn(h2, "mt-2")}>הילד חכם ונבון, אבל הקודים החברתיים לא תמיד ברורים לו.</h2>
        </div>
        <p className={cn(body, "max-w-[26em] opacity-85")}>יש חוקים שאף אחד לא כותב, וכולם מצפים שנדע. בכותב החוק לכל רגע כזה יש חוק, תמרור ושם.</p>
      </div>
      <ul className={cn(pad, "mt-10 flex snap-x snap-mandatory gap-5 overflow-x-auto pb-4 lg:mt-[2.5vw] lg:grid lg:grid-cols-4 lg:gap-[1.4vw] lg:overflow-visible")}>
        {MOMENTS.map((m, i) => (
          <li key={m.img} className={cn(card, "w-[260px] shrink-0 snap-start p-3 md:w-[300px] lg:w-auto lg:p-[0.8vw]")} style={{ rotate: `${[-1.5, 1, -0.8, 1.6][i]}deg` }}>
            <img src={`./assets/${m.img}`} alt={m.alt} loading="lazy" className="aspect-[4/3] w-full rounded-[20px] object-cover lg:rounded-[1.1vw]" />
            <p className="mt-3 px-1 text-[19px] font-bold leading-snug md:text-[20px] lg:mt-[0.8vw] lg:text-[1.15vw]">{m.text}</p>
            <p className="mt-2 flex items-center gap-2 px-1 pb-1 text-[15px] lg:text-[0.85vw]">
              <span className="flex size-6 items-center justify-center rounded-full bg-primary text-[13px] font-bold text-primary-foreground lg:size-[1.4vw] lg:text-[0.75vw]">{m.law}</span>
              <span>
                חוק {m.law}: <b className="text-primary">{m.title}</b>
              </span>
            </p>
          </li>
        ))}
      </ul>
    </section>
  );
}

/* ---------- 2. the method: a two-lane road ---------- */

const PAIRS = [
  { law: "שמירת פרטיות", image: "./assets/lesson-1.webp", alt: "ילד מביט בתמרור אין כניסה", traffic: "תמרור \"אין כניסה\" אוסר על הנהג להיכנס.", social: "לא נכנסים לחדר של מישהו ולא נוגעים בחפצים שלו בלי רשות." },
  { law: "קבלת סמכות", image: "./assets/lesson-2.webp", alt: "שוטר מסביר לילד ליד הכביש", traffic: "כשהשוטר מכוון את התנועה, כל הנהגים מקשיבים לו.", social: "מקשיבים למי שאחראי: להורים, למורה ולמנהל." },
  { law: "הצטרפות לקבוצה", image: "./assets/lesson-3.webp", alt: "שני ילדים מדברים וילד שלישי מתבונן ומחכה", traffic: "רכב שמשתלב בנתיב בודק, מאותת, ורק אז נכנס.", social: "מתבוננים, מחכים לרגע המתאים ושואלים: אפשר להצטרף?" },
  { law: "מרחב אישי", image: "./assets/lesson-4.webp", alt: "ילד פורש ידיים ומראה מרחק של יד", traffic: "שומרים מרחק מהרכב שלפנינו.", social: "שומרים מרחק של יד, ושואלים לפני שנוגעים." },
];

function Method() {
  return (
    <section id="sales-method" className={cn(pad, "scroll-mt-[var(--banner-h)] py-16 lg:py-[5vw]")}>
      <div className="mx-auto max-w-[52em] text-center">
        <p className={kicker}>השיטה</p>
        <h2 className={cn(h2, "mt-2")}>חוק שהילד כבר מכיר מהכביש, הופך לחוק חברתי שהוא מבין.</h2>
        <p className={cn(body, "mt-4")}>חוקי תנועה ברורים, הגיוניים, ויש להם תמרור. כותב החוק לוקח את ההיגיון הזה אל החיים החברתיים, וכך נוצרת שפה משותפת בבית: מספיק לומר "אין כניסה!" והילד כבר יודע מה לעשות.</p>
      </div>

      {/* the road: traffic lane on the right, social lane on the left, the signs on the dashed middle line */}
      <div className="relative mx-auto mt-12 max-w-[1240px] md:px-12 md:pb-8 lg:mt-[3vw] lg:px-[3.5vw] lg:pb-[2vw]">
        <div aria-hidden="true" className="absolute inset-0 hidden rounded-[48px] bg-progress-track/35 md:block lg:rounded-[3vw]" />
        <div aria-hidden="true" className="absolute inset-y-8 right-3 hidden w-2.5 rounded-full bg-[repeating-linear-gradient(to_bottom,hsl(var(--primary))_0_22px,white_22px_44px)] opacity-70 md:block" />
        <div aria-hidden="true" className="absolute inset-y-8 left-3 hidden w-2.5 rounded-full bg-[repeating-linear-gradient(to_bottom,hsl(var(--primary))_0_22px,white_22px_44px)] opacity-70 md:block" />
        <div aria-hidden="true" className="absolute inset-y-6 left-1/2 hidden w-1.5 -translate-x-1/2 bg-[repeating-linear-gradient(to_bottom,white_0_34px,transparent_34px_60px)] md:block" />
        <div className="relative hidden grid-cols-[1fr_auto_1fr] items-center gap-6 pb-2 pt-8 text-[16px] font-bold md:grid lg:pt-[2vw] lg:text-[1vw]">
          <p className="text-right">בכביש התנועה 🚗</p>
          <span className="w-[130px] lg:w-[9vw]" />
          <p className="text-left text-primary">בכביש החברתי 🤝</p>
        </div>
        <ol className="relative flex flex-col gap-6 md:gap-4 lg:gap-[1vw]">
          {PAIRS.map((p, i) => (
            <li key={p.law} className="grid items-center gap-4 rounded-[28px] bg-surface p-4 md:grid-cols-[1fr_auto_1fr] md:gap-6 md:bg-transparent md:p-0 md:py-3">
              <p className="order-2 text-[17px] leading-snug md:order-none md:text-[19px] lg:text-[1.1vw]">
                <span className="mb-1 block text-[13px] font-bold opacity-70 md:hidden">בכביש התנועה</span>
                {p.traffic}
              </p>
              <figure className="order-1 flex items-center gap-3 md:order-none md:flex-col md:gap-2">
                <span className="relative block size-[92px] shrink-0 overflow-hidden rounded-full bg-card p-1.5 shadow-[0_10px_24px_hsl(var(--mist)/0.6)] md:size-[130px] lg:size-[9vw]">
                  <img src={p.image} alt={p.alt} loading="lazy" className="size-full rounded-full object-cover" />
                </span>
                <figcaption className="text-right md:text-center">
                  <span className="block font-hand text-[22px] leading-none lg:text-[1.3vw]">חוק מספר {i + 1}</span>
                  <span className="block text-[18px] font-bold text-primary lg:text-[1.1vw]">{p.law}</span>
                </figcaption>
              </figure>
              <p className="order-3 text-[18px] font-bold leading-snug md:text-left md:text-[20px] lg:text-[1.2vw]">
                <span className="mb-1 block text-[13px] text-primary md:hidden">בכביש החברתי</span>
                {p.social}
              </p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/* ---------- 3. the tour: the real lesson road ---------- */

const STEPS = [
  { name: "הקדמה", text: "מכירים את החוק: מה הוא אומר בכביש התנועה, ומה בכביש החברתי.", shot: "intro", alt: "מסך ההקדמה של חוק 1: ילד ליד תמרור אין כניסה, וההסבר בשני הכבישים" },
  { name: "בכביש התנועה", text: "משחק נהיגה אמיתי, שבו הילד שומר על החוק בעצמו, על הכביש.", shot: "traffic", alt: "משחק הנהיגה: מכוניות על כביש ובחירה מתי להיכנס" },
  { name: "בכביש החברתי", text: "סרטונים קצרים עם כותב החוק, שמראים את החוק בחיים.", shot: "social", alt: "סרטון של כותב החוק שמסביר את החוק בחיים" },
  { name: "משחק ותרגול", text: "משחקים ושאלות שבודקים שהחוק הובן, עם הסבר על כל תשובה.", shot: "practice", alt: "משחק תרגול: ילד מול דלת סגורה, ובחירה מה נכון לעשות" },
  { name: "יישום בבית", text: "דף פעילות להדפסה ואתגר שבועי, לתרגול יחד עם ההורים.", shot: "home", alt: "יישום בבית: דף מדבקות אין כניסה להדפסה" },
];

function Tour() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // the tour drives itself until the parent picks a stop (and never with reduced motion)
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), 5000);
    return () => window.clearInterval(id);
  }, [paused]);

  const pick = useCallback((i: number) => {
    setActive(i);
    setPaused(true);
  }, []);
  const step = STEPS[active];

  return (
    <section id="sales-tour" className="scroll-mt-[var(--banner-h)] overflow-hidden rounded-[40px] bg-surface py-16 md:rounded-[64px] lg:rounded-[5.6vw] lg:py-[4.5vw]">
      <div className={pad}>
        <div className="mx-auto max-w-[52em] text-center">
          <p className={kicker}>סיור במשחק</p>
          <h2 className={cn(h2, "mt-2")}>כל חוק הוא נסיעה קצרה, עם חמש תחנות.</h2>
          <p className={cn(body, "mt-3 opacity-85")}>זו הדרך שהילד רואה בראש כל שיעור. לחצו על תחנה כדי לראות אותה.</p>
        </div>

        <div className="mx-auto mt-10 max-w-[1000px] rounded-[28px] bg-card px-8 pb-2 pt-5 md:px-14 lg:mt-[2.5vw] lg:rounded-[1.6vw] lg:px-[3.5vw] lg:pt-[1.2vw]">
          <div className="md:hidden">
            <LessonProgress steps={STEPS.map((s) => s.name)} current={active} onStepSelect={pick} compact />
          </div>
          <div className="max-md:hidden">
            <LessonProgress steps={STEPS.map((s) => s.name)} current={active} onStepSelect={pick} />
          </div>
        </div>

        <div className="mt-10 grid items-center gap-10 lg:mt-[3vw] lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-[3vw]">
          <div key={active} className="text-right motion-safe:animate-fade-up" aria-live="polite">
            <p className="font-hand text-[30px] leading-none lg:text-[1.9vw]">תחנה {active + 1}</p>
            <h3 className="mt-1 text-[34px] font-bold leading-tight text-primary md:text-[44px] lg:text-[2.8vw]">{step.name}</h3>
            <p className={cn(body, "mt-3")}>{step.text}</p>
            <div className="mt-6 flex gap-2" aria-hidden="true">
              {STEPS.map((s, i) => (
                <span key={s.name} className={cn("h-2 rounded-full transition-all duration-300 lg:h-[0.45vw]", i === active ? "w-10 bg-primary lg:w-[2.6vw]" : "w-4 bg-progress-track lg:w-[1vw]")} />
              ))}
            </div>
          </div>
          <div className="relative pb-4 pl-[13%]">
            <Laptop key={`d-${step.shot}`} src={`d-${step.shot}.webp`} alt={step.alt} className="motion-safe:animate-fade-in-scale" />
            <Phone key={`m-${step.shot}`} src={`m-${step.shot}.webp`} alt={`${step.alt} (בפלאפון)`} className="absolute -bottom-4 left-0 w-[26%] rotate-[-3deg] motion-safe:animate-fade-up" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- 4. what's inside: the licence, the phones, the road map ---------- */

const GAINS = [
  { title: "שפה משותפת בבית", text: "לכל חוק יש שם ותמרור, וקל להזכיר אותו ברגע האמת, בלי הטפה." },
  { title: "לומדים דרך משחק", text: "משחקי נהיגה, סרטונים ושאלות, וחלזונות על כל הצלחה. ילדים רוצים לחזור." },
  { title: "צעד אחר צעד", text: "חוק חדש בכל שבוע, בחמש תחנות קבועות. בלי עומס ובלי לדלג." },
  { title: "מהמסך אל החיים", text: "דף פעילות ואתגר שבועי לבית, כדי שהחוק יעבור אל היום יום." },
];

function Licence() {
  const stamped = 4;
  return (
    <section id="sales-inside" className={cn(pad, "grid scroll-mt-[var(--banner-h)] items-center gap-12 py-16 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,0.95fr)] lg:gap-[4vw] lg:py-[5vw]")}>
      <div className="text-right">
        <p className={kicker}>מה הילד לוקח מהדרך</p>
        <h2 className={cn(h2, "mt-2")}>על כל חוק חותמת, ובסוף רישיון חברתי מלא.</h2>
        <ol className="mt-8 grid gap-x-8 gap-y-6 sm:grid-cols-2 lg:mt-[2vw] lg:gap-x-[2vw] lg:gap-y-[1.6vw]">
          {GAINS.map((g, i) => (
            <li key={g.title} className="flex gap-4">
              <span className="flex size-12 shrink-0 rotate-[-8deg] items-center justify-center rounded-full border-[3px] border-dashed border-primary/70 text-[20px] font-bold text-primary lg:size-[2.9vw] lg:text-[1.15vw]">
                {i + 1}
              </span>
              <span>
                <span className="block text-[20px] font-bold lg:text-[1.2vw]">{g.title}</span>
                <span className="mt-1 block text-[16px] leading-relaxed md:text-[17px] lg:text-[0.98vw]">{g.text}</span>
              </span>
            </li>
          ))}
        </ol>
      </div>

      {/* the social licence, as it looks in the child's account */}
      <div className="relative mx-auto w-full max-w-[560px]">
        <div className={cn(card, "relative overflow-hidden p-6 md:p-8 lg:p-[2vw]")} style={{ rotate: "-2deg" }}>
          <div className="flex items-center justify-between">
            <p className="text-[22px] font-bold md:text-[26px] lg:text-[1.5vw]">הרישיון החברתי שלי</p>
            <span className="rounded-full bg-brand-sun px-3 py-1 text-[14px] font-bold lg:text-[0.8vw]">נהג חדש</span>
          </div>
          <div className="mt-5 flex items-center gap-5 lg:mt-[1.2vw]">
            <span className="flex size-[84px] items-center justify-center rounded-[22px] bg-primary text-[44px] font-bold text-primary-foreground lg:size-[4.6vw] lg:text-[2.4vw]">ש</span>
            <div>
              <p className="text-[14px] opacity-70 lg:text-[0.8vw]">שם הנהג</p>
              <p className="font-hand text-[34px] leading-none lg:text-[2vw]">השם של הילד</p>
            </div>
          </div>
          <p className="mt-5 text-[15px] lg:text-[0.9vw]">חותמות: <b>{stamped}</b> מתוך 20 חוקים</p>
          <ol className="mt-3 grid grid-cols-10 gap-1.5 lg:gap-[0.4vw]">
            {Array.from({ length: 20 }, (_, i) => (
              <li
                key={i}
                className={cn(
                  "flex aspect-square items-center justify-center rounded-full text-[11px] font-bold lg:text-[0.65vw]",
                  i < stamped ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-mist/70 text-mist",
                )}
                style={i < stamped ? { rotate: `${[-12, 8, -5, 14][i]}deg` } : undefined}
              >
                {i < stamped ? <Check className="size-3.5 lg:size-[0.9vw]" strokeWidth={3.5} /> : i + 1}
              </li>
            ))}
          </ol>
          <div aria-hidden="true" className="absolute -bottom-10 inset-x-0 h-20 rounded-[50%] bg-surface" />
        </div>
        <img src="./assets/snail.png" alt="" className="absolute -left-4 -top-10 w-[74px] motion-safe:animate-bob lg:w-[4.6vw]" />
      </div>
    </section>
  );
}

const SCREENS = [
  { src: "m-member.webp", title: "דף בית אישי", text: "ממשיכים בדיוק מאיפה שעצרו.", alt: "דף הבית של הילד: לאן נוסעים היום, והחוק שנפתח השבוע" },
  { src: "m-distance.webp", title: "משחקי נהיגה", text: "בכל חוק משחק אחר על הכביש.", alt: "משחק נהיגה: שומרים מרחק מהרכב שמלפנים" },
  { src: "m-forum.webp", title: "פורום ילדים מוגן", text: "שואלים, עוזרים, וכותב החוק עונה.", alt: "פורום הילדים וכללי הפורום" },
  { src: "m-account.webp", title: "רישיון וחותמות", text: "רואים כמה כבר עברו בדרך.", alt: "הרישיון החברתי של הילד עם חותמות" },
];

/** Four phones standing on a road. */
function Screens() {
  return (
    <section aria-labelledby="screens-title" className="relative overflow-hidden pb-16 lg:pb-[5vw]">
      <div className={cn(pad, "text-center")}>
        <p className={kicker}>עובד גם בפלאפון</p>
        <h2 id="screens-title" className={cn(h2, "mt-2")}>הכול במקום אחד, בכל מכשיר.</h2>
      </div>
      <div className="relative mt-12 lg:mt-[3vw]">
        <div aria-hidden="true" className="absolute inset-x-0 bottom-[96px] h-[70px] bg-progress-track/60 md:bottom-[104px] lg:bottom-[6.2vw] lg:h-[4.4vw]">
          <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-[repeating-linear-gradient(to_left,white_0_48px,transparent_48px_88px)]" />
        </div>
        <ul className={cn(pad, "relative grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-8 lg:gap-[2.2vw]")}>
          {SCREENS.map((sc, i) => (
            <li key={sc.src} className="text-center">
              <Phone src={sc.src} alt={sc.alt} className={cn("mx-auto w-full max-w-[250px] lg:max-w-[14vw]", i % 2 ? "rotate-[2deg]" : "rotate-[-2deg]")} />
              <p className="mt-6 text-[19px] font-bold text-primary md:text-[21px] lg:text-[1.2vw]">{sc.title}</p>
              <p className="mt-1 text-[15px] leading-snug md:text-[17px] lg:text-[0.95vw]">{sc.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/** The 20 laws as a road: law 1 open for everyone, then a new one each week. */
function LawMap({ lessons, trialHref }: { lessons: SalesLesson[]; trialHref: string }) {
  const scroller = useRef<HTMLDivElement>(null);
  // RTL: the road starts on the right, so "forward" (to later laws) scrolls left
  const move = (dir: 1 | -1) => scroller.current?.scrollBy({ left: -dir * scroller.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section aria-labelledby="map-title" className="bg-surface py-16 lg:py-[4.5vw]">
      <div className={cn(pad, "flex flex-col justify-between gap-6 lg:flex-row lg:items-end")}>
        <div className="max-w-[44em] text-right">
          <p className={kicker}>מפת הדרך</p>
          <h2 id="map-title" className={cn(h2, "mt-2")}>20 חוקים, אחד בכל שבוע, בבית, בכיתה ובחצר.</h2>
          <p className={cn(body, "mt-3 opacity-85")}>החוק הראשון פתוח לכולם. אחרי הרכישה נפתח החוק השני מיד, ומשם חוק חדש בכל שבוע מיום ההצטרפות.</p>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={() => move(-1)} aria-label="לחוקים הקודמים" className="flex size-12 items-center justify-center rounded-full bg-card text-primary transition-colors hover:bg-answer lg:size-[3vw]">
            <ChevronRight className="size-6 lg:size-[1.4vw]" />
          </button>
          <button type="button" onClick={() => move(1)} aria-label="לחוקים הבאים" className="flex size-12 items-center justify-center rounded-full bg-card text-primary transition-colors hover:bg-answer lg:size-[3vw]">
            <ChevronLeft className="size-6 lg:size-[1.4vw]" />
          </button>
        </div>
      </div>

      <div ref={scroller} className={cn(pad, "mt-10 snap-x scroll-px-5 overflow-x-auto pb-6 [scrollbar-width:thin] md:scroll-px-14 lg:mt-[2.5vw] lg:scroll-px-[5.385vw]")}>
        <ol className="relative flex w-max gap-5 pt-2 lg:gap-[1.3vw]">
          {/* the road under the cards */}
          <span aria-hidden="true" className="absolute inset-x-0 bottom-[34px] h-2 rounded-full bg-progress-track lg:bottom-[2vw] lg:h-[0.42vw]" />
          {lessons.map((l) => {
            const free = l.number === 1;
            const inner = (
              <>
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[18px] bg-surface lg:rounded-[1vw]">
                  {l.image && <img src={l.image.src} alt="" loading="lazy" className="size-full object-cover" />}
                  {!free && (
                    <span className="absolute left-2 top-2 flex size-8 items-center justify-center rounded-full bg-card/95 lg:size-[1.9vw]">
                      <Lock className="size-4 text-foreground lg:size-[0.95vw]" />
                    </span>
                  )}
                </span>
                <span className="block px-1 pt-2 text-right">
                  <span className="block font-hand text-[22px] leading-tight lg:text-[1.25vw]">חוק מספר {l.number}</span>
                  <span className="block text-[17px] font-bold leading-tight text-primary lg:text-[1vw]">{l.title}</span>
                </span>
              </>
            );
            return (
              <li key={l.number} className="relative w-[200px] shrink-0 snap-start pb-[96px] lg:w-[12vw] lg:pb-[5.6vw]">
                {free ? (
                  <a href={trialHref} className={cn(card, "block p-2 ring-4 ring-brand-sun transition-transform hover:-translate-y-1 lg:p-[0.5vw]")}>
                    {inner}
                  </a>
                ) : (
                  <div className={cn(card, "p-2 lg:p-[0.5vw]")}>{inner}</div>
                )}
                {/* the stop on the road */}
                <span className="absolute bottom-[34px] right-1/2 size-4 translate-x-1/2 translate-y-1/2 rounded-full bg-primary ring-4 ring-surface lg:bottom-[2vw] lg:size-[0.9vw]" />
                <span className="absolute bottom-0 right-1/2 translate-x-1/2 whitespace-nowrap text-[14px] font-bold lg:text-[0.8vw]">
                  {free ? "פתוח לכולם" : l.number === 2 ? "מיד אחרי הרכישה" : `שבוע ${l.number - 2}`}
                </span>
                {free && <img src="./assets/snail.png" alt="" className="absolute bottom-[38px] right-[12%] w-[48px] motion-safe:animate-bob lg:bottom-[2.2vw] lg:w-[2.8vw]" />}
              </li>
            );
          })}
        </ol>
      </div>
    </section>
  );
}

/* ---------- who is behind it ---------- */

function Founder() {
  return (
    <section className={cn(pad, "py-16 lg:py-[5vw]")}>
      <div className={cn(card, "relative mx-auto grid max-w-[1200px] items-center gap-8 overflow-hidden p-6 md:p-10 lg:grid-cols-[auto_minmax(0,1fr)] lg:gap-[3vw] lg:p-[3vw]")}>
        {/* Placeholder until there's a photo of Ruchi. */}
        <div className="relative mx-auto aspect-square w-[220px] md:w-[280px] lg:w-[17vw]">
          <div className="absolute inset-0 rotate-[-5deg] rounded-[36px] bg-plate" />
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[36px] border-2 border-dashed border-mist bg-surface text-center">
            <span className="text-[56px] font-bold text-primary lg:text-[3.4vw]">ר״ס</span>
            <span className="mt-1 text-[14px] opacity-70 lg:text-[0.8vw]">כאן תבוא תמונה של רוחי</span>
          </div>
        </div>
        <div className="text-right">
          <p className={kicker}>מי עומדת מאחורי השיטה</p>
          <h2 className={cn(h2, "mt-2")}>רוחי סקיגן, קלינאית תקשורת</h2>
          <p className={cn(body, "mt-4")}>
            רוחי סקיגן היא קלינאית תקשורת ויזמת חינוכית. היא פוגשת ילדים בכל שבוע בקליניקה, בקבוצות תקשורת ובבתי ספר, ויוצרת משחקים טיפוליים ותוכן מקצועי להורים ולמטפלים.
          </p>
          <p className={cn(body, "mt-3")}>
            מתוך העבודה היום יומית עם ילדים נולדה שיטת כותב החוק, דרך פשוטה וברורה ללמד קודים חברתיים, שרוחי משתמשת בה כבר שנים. אחרי הספר "כותב החוק", השיטה מגיעה עכשיו גם כמערכת שהילד עובר בעצמו.
          </p>
          <p className="mt-5 font-hand text-[36px] leading-none text-primary lg:text-[2.2vw]">רוחי סקיגן</p>
        </div>
      </div>
    </section>
  );
}

/* ---------- 5. price: two road signs ---------- */

function SpeedSign({ value, size, muted }: { value: ReactNode; size: "lg" | "sm"; muted?: boolean }) {
  return (
    <span
      className={cn(
        "flex aspect-square items-center justify-center rounded-full bg-card font-bold leading-none shadow-[0_14px_30px_hsl(var(--mist)/0.55)]",
        size === "lg" ? "w-[180px] border-[17px] text-[58px] md:w-[270px] md:border-[22px] md:text-[88px] lg:w-[15vw] lg:border-[1.3vw] lg:text-[5vw]" : "w-[118px] border-[11px] text-[28px] md:w-[170px] md:border-[14px] md:text-[38px] lg:w-[9.4vw] lg:border-[0.8vw] lg:text-[2.1vw]",
        muted ? "border-mist/70 text-foreground/70" : "border-primary text-foreground",
      )}
    >
      {value}
    </span>
  );
}

function Price({ onJoin }: { onJoin: () => void }) {
  const included = [
    "גישה ל־20 החוקים, חוק חדש בכל שבוע",
    "משחקי נהיגה, סרטונים ותרגול בכל חוק",
    "דף פעילות להדפסה ואתגר שבועי לבית",
    "פורום ילדים מוגן, עם תשובות של כותב החוק",
    "רישיון חברתי שמתמלא בחותמות",
  ];
  return (
    <section id="sales-price" className="scroll-mt-[var(--banner-h)] rounded-[40px] bg-surface py-16 md:rounded-[64px] lg:rounded-[5.6vw] lg:py-[5vw]">
      <div className={cn(pad, "mx-auto max-w-[52em] text-center")}>
        <p className={kicker}>המחיר</p>
        <h2 className={cn(h2, "mt-2")}>מערכת שלמה, במחיר של פחות מחצי פגישת טיפול.</h2>
        <p className={cn(body, "mt-4")}>פגישת טיפול אחת עולה להורים בדרך כלל 300 עד 400 ₪. כותב החוק מלווה את הילד 20 שבועות, עם תרגול שאפשר לחזור אליו בכל יום. הוא לא בא במקום טיפול, והוא מצוין גם כתרגול בין הפגישות.</p>
      </div>

      <div className={cn(pad, "mx-auto mt-12 grid max-w-[1300px] items-center gap-10 lg:mt-[3vw] lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)] lg:gap-[3vw]")}>
        {/* the signs */}
        <div className="flex items-end justify-center gap-4 md:gap-10">
          <figure className="flex flex-col items-center">
            <SpeedSign size="lg" value={<span className="flex flex-col items-center">{PRICE}<span className="text-[26px] lg:text-[1.5vw]">₪</span></span>} />
            <span aria-hidden="true" className="h-10 w-3 bg-mist/60 lg:h-[2.6vw] lg:w-[0.7vw]" />
            <figcaption className="whitespace-nowrap rounded-[12px] bg-brand-sun px-3 py-2 text-center text-[14px] font-bold md:px-4 md:text-[17px] lg:text-[1vw]">
              כותב החוק · מחיר השקה
              <s className="ms-2 font-normal opacity-60">{FULL_PRICE}&nbsp;₪</s>
            </figcaption>
          </figure>
          <figure className="flex flex-col items-center">
            <SpeedSign size="sm" muted value={<span className="flex flex-col items-center whitespace-nowrap text-[22px] md:text-[32px] lg:text-[1.75vw]"><span dir="ltr">300–400</span><span className="text-[18px] lg:text-[1vw]">₪</span></span>} />
            <span aria-hidden="true" className="h-16 w-2.5 bg-mist/50 lg:h-[4.2vw] lg:w-[0.55vw]" />
            <figcaption className="whitespace-nowrap rounded-[12px] bg-card px-3 py-2 text-center text-[13px] md:px-4 md:text-[15px] lg:text-[0.9vw]">פגישת טיפול אחת</figcaption>
          </figure>
        </div>

        {/* what's in it */}
        <div className={cn(card, "p-6 text-right md:p-9 lg:p-[2.4vw]")}>
          <p className="text-[22px] font-bold lg:text-[1.35vw]">{PRICE} ₪ לשנה שלמה</p>
          <p className="mt-1 text-[16px] opacity-80 lg:text-[0.95vw]">תשלום אחד, בלי חידוש אוטומטי ובלי חיובים נוספים</p>
          <ul className="mt-6 flex flex-col gap-3 lg:mt-[1.4vw] lg:gap-[0.8vw]">
            {included.map((it) => (
              <li key={it} className="flex items-start gap-3 text-[17px] md:text-[18px] lg:text-[1.05vw]">
                <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground lg:size-[1.4vw]">
                  <Check className="size-4 lg:size-[0.9vw]" strokeWidth={3.5} />
                </span>
                {it}
              </li>
            ))}
          </ul>
          <BuyButton onClick={onJoin} className="mt-8 w-full lg:mt-[2vw]" label="אני רוצה את כותב החוק" />
        </div>
      </div>
    </section>
  );
}

/* ---------- 6. questions ---------- */

const FAQ: [string, string][] = [
  ["למי זה מתאים?", "לילדים שרוצים ללמוד ולתרגל קודים חברתיים בצורה ברורה ומדורגת, ולהורים שמחפשים שפה משותפת וכלים לבית."],
  ["אפשר לנסות לפני שקונים?", "כן. החוק הראשון, שמירת פרטיות, פתוח לכולם עם כל חמש התחנות, בלי הרשמה."],
  ["איך החוקים נפתחים?", "מיד אחרי הרכישה נפתח החוק השני, ומשם נפתח חוק חדש בכל שבוע, לפי יום ההצטרפות של הילד. ככה יש זמן לתרגל כל חוק בבית."],
  ["זה מנוי מתחדש?", "לא. משלמים פעם אחת ומקבלים גישה למערכת לשנה שלמה. אין חידוש אוטומטי ואין חיובים נוספים."],
  ["צריך שהורה יישב ליד הילד?", "הילד יכול לעבור את התחנות לבד. בתחנה יישום בבית יש דף פעילות ואתגר שבועי שכדאי לעשות יחד."],
  ["הפורום בטוח לילדים?", "הפורום מנוהל ויש לו כללים ברורים. אסור לשתף בו פרטים אישיים, וכותב החוק עונה בו בעצמו."],
];

function Faq() {
  return (
    <section id="sales-faq" className={cn(pad, "mx-auto grid max-w-[1400px] scroll-mt-[var(--banner-h)] gap-8 py-16 lg:grid-cols-[minmax(0,0.7fr)_minmax(0,1.3fr)] lg:gap-[3vw] lg:py-[5vw]")}>
      <div className="text-right">
        <p className={kicker}>שאלות ותשובות</p>
        <h2 className={cn(h2, "mt-2")}>מה עוד חשוב לדעת</h2>
      </div>
      <div className="flex flex-col gap-3 lg:gap-[0.8vw]">
        {FAQ.map(([q, a]) => (
          <details key={q} className={cn(card, "group px-6 py-5 text-right shadow-none ring-1 ring-mist/30 open:shadow-[3px_9px_24px_0_hsl(var(--mist)/0.35)] lg:px-[1.6vw] lg:py-[1.2vw]")}>
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-bold md:text-[21px] lg:text-[1.2vw]">
              {q}
              <ChevronDown className="size-6 shrink-0 text-primary transition-transform group-open:rotate-180 lg:size-[1.4vw]" />
            </summary>
            <p className="mt-3 text-[17px] leading-relaxed md:text-[18px] lg:text-[1.02vw]">{a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}

/* ---------- the end of the road ---------- */

function Finish({ onJoin, trialHref }: { onJoin: () => void; trialHref: string }) {
  return (
    <section className="relative overflow-hidden rounded-t-[40px] bg-sidebar pb-14 pt-16 max-lg:pb-[calc(120px+env(safe-area-inset-bottom))] md:rounded-t-[64px] lg:rounded-t-[5.6vw] lg:pb-[3vw] lg:pt-[4.5vw]">
      <div className={cn(pad, "relative text-center")}>
        <h2 className={cn(h2, "mx-auto max-w-[22em]")}>יוצאים לדרך?</h2>
        <p className={cn(body, "mx-auto mt-3 max-w-[34em]")}>מתחילים בחוק הראשון בחינם, וממשיכים לכל 20 החוקים במחיר השקה.</p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row lg:mt-[2vw]">
          <BuyButton onClick={onJoin} />
          <TrialLink href={trialHref} className="bg-card/50" />
        </div>
      </div>
      {/* the road ends here, with the snail at the finish */}
      <div aria-hidden="true" className="relative mx-5 mt-12 h-16 md:mx-14 lg:mx-[5.385vw] lg:mt-[3vw] lg:h-[4vw]">
        <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-progress-track lg:h-[0.42vw]" />
        <div className="absolute inset-y-0 right-0 w-[78%] [mask-image:linear-gradient(to_left,black_85%,transparent)]">
          <div className="absolute inset-x-0 top-1/2 h-2 -translate-y-1/2 rounded-full bg-primary lg:h-[0.42vw]" />
        </div>
        <img src="./assets/snail.png" alt="" className="absolute bottom-1/2 left-[22%] w-[56px] motion-safe:animate-bob lg:w-[3.2vw]" />
        <Flag className="absolute bottom-1/2 left-0 size-10 text-primary lg:size-[2.4vw]" />
      </div>
      <div className={cn(pad, "mt-6 flex flex-col items-center justify-between gap-3 text-[15px] md:flex-row lg:text-[0.9vw]")}>
        <KotevLogo className="h-10 w-auto lg:h-[2.6vw]" />
        <p className="opacity-80">כותב החוק · השיטה של רוחי סקיגן</p>
      </div>
    </section>
  );
}

/* ---------- purchase window ---------- */

/** Until payments are connected: says so, and lets you look around as a child who bought access. */
function JoinDialog({ onClose, onDemoLogin }: { onClose: () => void; onDemoLogin: () => void }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  const [entering, setEntering] = useState(false);
  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-foreground/45 p-4" onClick={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="join-title"
        className="relative w-full max-w-[480px] rounded-[32px] bg-card p-7 text-right shadow-2xl motion-safe:animate-fade-in-scale md:p-9"
        onClick={(e) => e.stopPropagation()}
      >
        <button type="button" onClick={onClose} aria-label="סגירה" className="absolute left-4 top-4 flex size-10 items-center justify-center rounded-full bg-surface">
          <X className="size-5" />
        </button>
        <h2 id="join-title" className="text-[28px] font-bold leading-tight text-primary">
          הרכישה תיפתח בקרוב
        </h2>
        <p className="mt-3 text-[18px] leading-relaxed">אנחנו מחברים עכשיו את מערכת התשלום. בינתיים אפשר לראות איך המערכת נראית למי שכבר רכש.</p>
        <button
          type="button"
          disabled={entering}
          onClick={() => {
            setEntering(true);
            onDemoLogin();
          }}
          className="mt-6 w-full rounded-full bg-brand-sun p-4 text-[19px] font-bold transition-[filter] hover:brightness-105"
        >
          כניסה לדוגמה, כמו מי שרכש
        </button>
        <p className="mt-3 flex items-center gap-2 text-[14px] opacity-75">
          <Printer className="size-4" />
          הכפתור הזה זמני, עד שהתשלום יחובר.
        </p>
      </div>
    </div>
  );
}
