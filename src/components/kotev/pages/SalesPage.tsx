import { useEffect, useState, type ReactNode } from "react";
import { Check, ChevronDown, Gamepad2, Home, MessagesSquare, Play, Printer, Sparkles, X } from "lucide-react";

import { cn } from "@/lib/utils";
import { ArrowLeftIcon, KotevLogo } from "../icons";

/*
 * The home page for visitors who haven't bought access yet: a sales page for parents.
 * Big idea: "כמו שיש חוקים בכביש, יש חוקים גם בחברה" – every section is a stretch of road,
 * and the page's signature moments are the traffic sign ↔ social rule pairs, the five stops of a law,
 * and the price set against one therapy session.
 * Its own layout (no app rail): a sticky top bar, then full-width bands. Sizes are px with clamp() for type.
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

const wrap = "mx-auto w-full max-w-[1280px] px-5 md:px-10";
const h2 = "text-balance text-[clamp(30px,3.4vw,52px)] font-bold leading-[1.12] text-foreground";
const kicker = "font-hand text-[clamp(26px,2.4vw,40px)] leading-normal text-foreground";
const body = "text-[clamp(17px,1.25vw,21px)] leading-relaxed";
const softShadow = "shadow-[3px_9px_24px_0_hsl(var(--mist)/0.35)]";

function BuyButton({ onClick, className, label = `לרכישה במחיר השקה · ${PRICE} ₪` }: { onClick: () => void; className?: string; label?: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group inline-flex items-center justify-between gap-4 whitespace-nowrap rounded-full bg-primary py-2.5 pe-2.5 ps-6 text-[18px] font-bold text-primary-foreground shadow-[0_10px_24px_hsl(var(--primary)/0.35)] transition-[filter,transform] duration-200 hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] md:text-[20px]",
        className,
      )}
    >
      {label}
      <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-card md:size-12">
        <ArrowLeftIcon className="size-6 text-primary transition-transform duration-300 motion-safe:group-hover:-translate-x-1" />
      </span>
    </button>
  );
}

function TrialLink({ href, className, label = "להתנסות בחוק הראשון בחינם" }: { href: string; className?: string; label?: string }) {
  return (
    <a
      href={href}
      className={cn(
        "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-full border-2 border-foreground/80 px-6 py-3.5 text-[18px] font-bold transition-colors hover:bg-foreground hover:text-card focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:text-[20px]",
        className,
      )}
    >
      <Play className="size-5" strokeWidth={2.4} />
      {label}
    </a>
  );
}

export function SalesPage({ lessons, trialHref, joinOpen, onJoinOpenChange, onDemoLogin }: SalesPageProps) {
  const openJoin = () => onJoinOpenChange(true);
  return (
    <div dir="rtl" lang="he" className="min-h-dvh bg-background font-sans text-foreground">
      <a href="#sales-main" className="sr-only focus:not-sr-only focus:fixed focus:right-4 focus:top-4 focus:z-[80] focus:rounded-full focus:bg-card focus:px-4 focus:py-2">
        דילוג לתוכן
      </a>
      <TopBar onJoin={openJoin} trialHref={trialHref} onLogin={openJoin} />
      <main id="sales-main">
        <Hero onJoin={openJoin} trialHref={trialHref} />
        <Pains />
        <Method />
        <Benefits />
        <Steps />
        <Screens />
        <Inside lessons={lessons} trialHref={trialHref} />
        <Founder />
        <Price onJoin={openJoin} />
        <Faq />
        <FinalCta onJoin={openJoin} trialHref={trialHref} />
      </main>
      <Footer />
      {joinOpen && <JoinDialog onClose={() => onJoinOpenChange(false)} onDemoLogin={onDemoLogin} />}
    </div>
  );
}

/* ---------- top bar ---------- */

function TopBar({ onJoin, onLogin, trialHref }: { onJoin: () => void; onLogin: () => void; trialHref: string }) {
  const links = [
    ["השיטה", "#sales-method"],
    ["איך זה עובד", "#sales-steps"],
    ["מה במערכת", "#sales-inside"],
    ["מחיר", "#sales-price"],
    ["שאלות", "#sales-faq"],
  ];
  return (
    <header className="sticky top-0 z-40 border-b border-mist/30 bg-background/90 backdrop-blur">
      <div className={cn(wrap, "flex h-[68px] items-center justify-between gap-4 md:h-[84px]")}>
        <a href="#home" aria-label="כותב החוק" className="shrink-0">
          <KotevLogo className="h-11 w-auto md:h-14" />
        </a>
        <nav aria-label="ניווט בעמוד" className="hidden items-center gap-7 lg:flex">
          {links.map(([label, href]) => (
            <a key={href} href={href} onClick={(e) => scrollToId(e, href)} className="text-[18px] transition-colors hover:text-primary">
              {label}
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-2 md:gap-3">
          <button type="button" onClick={onLogin} className="hidden rounded-full px-4 py-2 text-[17px] underline-offset-4 hover:underline sm:block">
            כבר רכשתם? כניסה
          </button>
          <a href={trialHref} className="hidden rounded-full bg-surface px-5 py-2.5 text-[17px] font-bold transition-colors hover:bg-answer md:block">
            התנסות בחינם
          </a>
          <button type="button" onClick={onJoin} className="rounded-full bg-primary px-5 py-2.5 text-[16px] font-bold text-primary-foreground transition-[filter] hover:brightness-105 md:text-[17px]">
            לרכישה
          </button>
        </div>
      </div>
    </header>
  );
}

/** In-page links scroll smoothly without changing the address (the address picks the page in this app). */
function scrollToId(e: React.MouseEvent, href: string) {
  e.preventDefault();
  document.querySelector(href)?.scrollIntoView({ behavior: "smooth", block: "start" });
}

/* ---------- hero ---------- */

/* ---------- device mockups: real screens of the system in a laptop and a phone ---------- */

const MOCK = "./assets/mockups/";

function Laptop({ src, alt, className, eager }: { src: string; alt: string; className?: string; eager?: boolean }) {
  return (
    <figure className={cn("relative", className)}>
      <div className="rounded-t-[18px] bg-[#1f2a33] p-[2.2%] pb-[2.6%] shadow-[0_30px_70px_hsl(var(--mist)/0.75)]">
        <img src={MOCK + src} alt={alt} loading={eager ? "eager" : "lazy"} className="block aspect-[16/10] w-full rounded-[6px] bg-surface object-cover object-top" />
      </div>
      {/* the base, slightly wider than the screen, with the notch */}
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

/* ---------- hero ---------- */

function Hero({ onJoin, trialHref }: { onJoin: () => void; trialHref: string }) {
  return (
    <section className="relative overflow-hidden bg-surface">
      {/* the road under the hero: a soft lane with dashes */}
      <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[64px] bg-progress-track/60 md:h-[76px]">
        <div className="absolute inset-x-0 top-1/2 h-1.5 -translate-y-1/2 bg-[repeating-linear-gradient(to_left,white_0_48px,transparent_48px_88px)]" />
      </div>
      <div className={cn(wrap, "relative grid items-center gap-10 pb-[104px] pt-10 md:pb-[120px] md:pt-14 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:gap-10")}>
        <div className="text-right motion-safe:animate-fade-up">
          <p className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 text-[15px] md:text-[17px]">
            <Sparkles className="size-4 text-primary" />
            השיטה של רוחי סקיגן, קלינאית תקשורת
          </p>
          <h1 className="mt-5 text-[clamp(40px,3.6vw,64px)] font-bold leading-[1.08]">
            כמו שיש חוקים בכביש,
            <span className="block text-primary">יש חוקים גם בחברה.</span>
          </h1>
          <p className={cn(body, "mt-5 max-w-[34em]")}>
            כותב החוק היא מערכת דיגיטלית שמלמדת ילדים קודים חברתיים צעד אחר צעד. כל חוק חברתי מתחבר לחוק שהילד כבר מכיר מהכביש, דרך סרטונים, משחקים ותרגול בבית.
          </p>
          <div className="mt-8 flex flex-col items-stretch gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <BuyButton onClick={onJoin} />
            <TrialLink href={trialHref} />
          </div>
          <p className="mt-4 text-[15px] opacity-80 md:text-[17px]">
            <s className="opacity-70">{FULL_PRICE} ₪</s> · {PRICE} ₪ במחיר השקה · גישה לשנה, בלי חידוש אוטומטי
          </p>
        </div>

        <div className="relative mx-auto w-full max-w-[760px] pb-6 pl-[14%] motion-safe:animate-fade-in-scale lg:-ml-6 lg:pl-[12%]">
          <Laptop eager src="d-traffic.webp" alt="מסך משחק הנהיגה של חוק 1: מכונית על כביש ותמרור אין כניסה" />
          <Phone eager src="m-practice.webp" alt="מסך התרגול בפלאפון: ילד דופק על דלת סגורה" className="absolute -bottom-2 left-0 w-[27%] rotate-[-4deg]" />
          <div className={cn("absolute -top-8 right-[-4px] rotate-[3deg] rounded-[18px] bg-card px-4 py-3 text-right md:right-[-36px]", softShadow)}>
            <p className="text-[13px] font-bold text-primary md:text-[14px]">בכביש התנועה</p>
            <p className="text-[15px] leading-snug md:text-[16px]">משחק נהיגה אמיתי</p>
          </div>
          <div className={cn("absolute -bottom-2 right-[6%] rotate-[-2deg] rounded-[18px] bg-brand-sun px-4 py-3 text-right", softShadow)}>
            <p className="text-[13px] font-bold md:text-[14px]">בכביש החברתי</p>
            <p className="text-[15px] leading-snug md:text-[16px]">מתרגלים את אותו חוק</p>
          </div>
          <img src="./assets/snail.png" alt="" className="absolute -bottom-6 left-[22%] w-[64px] motion-safe:animate-bob md:w-[84px]" />
        </div>
      </div>
    </section>
  );
}

/* ---------- the problem ---------- */

function Pains() {
  const pains = [
    "נכנס לחדר של אח בלי לדפוק",
    "לא יודע איך להצטרף למשחק בהפסקה",
    "מתקרב מדי כשהוא מדבר עם חבר",
    "מתווכח עם המורה במקום להקשיב",
  ];
  return (
    <section className="py-16 md:py-24">
      <div className={cn(wrap, "grid gap-10 lg:grid-cols-[1fr_1.15fr] lg:items-center lg:gap-16")}>
        <div className="text-right">
          <p className={kicker}>מכירים את זה?</p>
          <h2 className={cn(h2, "-mt-2")}>הילד שלך חכם ונבון, אבל הקודים החברתיים לא תמיד ברורים לו.</h2>
          <p className={cn(body, "mt-5")}>
            יש חוקים שאף אחד לא כותב, וכולם מצפים שנדע. ילדים רבים צריכים שמישהו יסביר להם אותם במילים פשוטות, יראה להם דוגמאות, וייתן להם לתרגל שוב ושוב.
          </p>
        </div>
        <ul className="grid gap-3 sm:grid-cols-2 md:gap-4">
          {pains.map((p, i) => (
            <li
              key={p}
              className={cn("flex items-center gap-3 rounded-[24px] bg-card p-5 text-[18px] md:text-[20px]", softShadow)}
              style={{ rotate: `${[-1, 1.2, 0.8, -1.2][i]}deg` }}
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-alert/10 text-alert">
                <X className="size-5" strokeWidth={3} />
              </span>
              {p}
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- the method: traffic sign ↔ social rule ---------- */

const PAIRS = [
  {
    law: "שמירת פרטיות",
    image: "./assets/lesson-1.webp",
    alt: "ילד מביט בתמרור אין כניסה",
    traffic: "תמרור \"אין כניסה\" אוסר על הנהג להיכנס.",
    social: "לא נכנסים לחדר של מישהו ולא נוגעים בחפצים שלו בלי רשות.",
  },
  {
    law: "קבלת סמכות",
    image: "./assets/lesson-2.webp",
    alt: "שוטר מסביר לילד ליד הכביש",
    traffic: "כשהשוטר מכוון את התנועה, כל הנהגים מקשיבים לו.",
    social: "מקשיבים למי שאחראי: להורים, למורה ולמנהל.",
  },
  {
    law: "הצטרפות לקבוצה",
    image: "./assets/lesson-3.webp",
    alt: "שני ילדים מדברים וילד שלישי מתבונן ומחכה",
    traffic: "רכב שמשתלב בנתיב בודק, מאותת, ורק אז נכנס.",
    social: "מתבוננים, מחכים לרגע המתאים ושואלים: אפשר להצטרף?",
  },
  {
    law: "מרחב אישי",
    image: "./assets/lesson-4.webp",
    alt: "ילד פורש ידיים ומראה מרחק של יד",
    traffic: "שומרים מרחק מהרכב שלפנינו.",
    social: "שומרים מרחק של יד, ושואלים לפני שנוגעים.",
  },
];

function Method() {
  return (
    <section id="sales-method" className="scroll-mt-24 bg-surface py-16 md:py-24">
      <div className={wrap}>
        <div className="mx-auto max-w-[820px] text-center">
          <p className={kicker}>השיטה</p>
          <h2 className={cn(h2, "-mt-2")}>חוק שהילד כבר מכיר, הופך לחוק חברתי שהוא מבין.</h2>
          <p className={cn(body, "mt-5")}>
            ילדים מבינים חוקי תנועה: הם ברורים, הגיוניים, ויש להם תמרור. כותב החוק לוקח את ההיגיון הזה אל החיים החברתיים. ככה נוצרת שפה משותפת בבית: מספיק לומר "אין כניסה!" והילד כבר יודע מה לעשות.
          </p>
        </div>
        <ul className="mt-12 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {PAIRS.map((p) => (
            <li key={p.law} className={cn("group flex flex-col overflow-hidden rounded-[28px] bg-card", softShadow)}>
              <div className="relative aspect-[4/3] overflow-hidden">
                <img src={p.image} alt={p.alt} loading="lazy" className="size-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.04]" />
                <span className="absolute right-3 top-3 rounded-full bg-card/95 px-3 py-1 text-[15px] font-bold text-primary">{p.law}</span>
              </div>
              <div className="flex flex-1 flex-col gap-3 p-5 text-right">
                <p className="text-[16px] leading-snug">
                  <span className="mb-0.5 block text-[14px] font-bold opacity-70">בכביש התנועה</span>
                  {p.traffic}
                </p>
                <div aria-hidden="true" className="h-1 rounded-full bg-[repeating-linear-gradient(to_left,hsl(var(--progress-track))_0_18px,transparent_18px_30px)]" />
                <p className="text-[17px] font-bold leading-snug">
                  <span className="mb-0.5 block text-[14px] text-primary">בכביש החברתי</span>
                  {p.social}
                </p>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- what it gives the child ---------- */

function Benefits() {
  const items: { icon: ReactNode; title: string; text: string }[] = [
    { icon: <MessagesSquare className="size-6" />, title: "שפה משותפת בבית", text: "החוקים מקבלים שמות ותמרורים, וקל להזכיר אותם ברגע האמת בלי הטפה." },
    { icon: <Gamepad2 className="size-6" />, title: "לומדים דרך משחק", text: "משחקי נהיגה, סרטונים קצרים ושאלות, וחלזונות על כל הצלחה. ילדים רוצים לחזור." },
    { icon: <Sparkles className="size-6" />, title: "צעד אחר צעד", text: "חוק אחד בכל שבוע, וכל חוק בחמישה שלבים קבועים. בלי עומס ובלי לדלג." },
    { icon: <Home className="size-6" />, title: "תרגול בחיים עצמם", text: "דף פעילות להדפסה ואתגר שבועי לבית, כדי שהחוק יעבור מהמסך אל היום יום." },
  ];
  return (
    <section className="py-16 md:py-24">
      <div className={wrap}>
        <div className="grid items-center gap-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
        <div>
        <div className="max-w-[760px] text-right">
          <p className={kicker}>מה זה נותן לילד</p>
          <h2 className={cn(h2, "-mt-2")}>הבנה, ביטחון, וחברים שרוצים להיות איתו.</h2>
        </div>
        <ul className="mt-10 grid gap-5 sm:grid-cols-2">
          {items.map((it) => (
            <li key={it.title} className="rounded-[28px] border border-mist/40 bg-card p-6 text-right">
              <span className="flex size-12 items-center justify-center rounded-full bg-surface text-primary">{it.icon}</span>
              <h3 className="mt-4 text-[21px] font-bold">{it.title}</h3>
              <p className="mt-2 text-[17px] leading-relaxed">{it.text}</p>
            </li>
          ))}
        </ul>
        </div>
        <div className="relative mx-auto w-full max-w-[620px] pb-6 pr-[12%]">
          <Laptop src="d-member.webp" alt="דף הבית האישי של הילד: ממשיכים מאיפה שעצרנו, כרטיס גירוד וכל מה שצריך לחוק" />
          <Phone src="m-home.webp" alt="יישום בבית בפלאפון: דף מדבקות להדפסה" className="absolute -bottom-4 right-0 w-[27%] rotate-[3deg]" />
          <img src="./assets/snail.png" alt="" className="absolute -top-8 left-6 w-[64px] motion-safe:animate-bob md:w-[80px]" />
        </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- the five stops of a law ---------- */

const STEPS = [
  { name: "הקדמה", text: "מכירים את החוק: מה הוא אומר בכביש התנועה, ומה בכביש החברתי.", shot: "intro", alt: "מסך ההקדמה של חוק 1: ילד ליד תמרור אין כניסה, וההסבר בכביש התנועה ובכביש החברתי" },
  { name: "בכביש התנועה", text: "משחק נהיגה שבו הילד שומר על החוק בעצמו, על הכביש.", shot: "traffic", alt: "משחק הנהיגה: מכוניות על כביש ובחירה מתי להיכנס" },
  { name: "בכביש החברתי", text: "סרטונים קצרים עם הילד שלנו, שמראים את החוק בחיים.", shot: "social", alt: "סרטון של כותב החוק שמסביר את החוק בחיים" },
  { name: "משחק ותרגול", text: "משחקים ושאלות שבודקים שהחוק הובן, עם הסבר על כל תשובה.", shot: "practice", alt: "משחק תרגול: ילד מול דלת סגורה, ובחירה מה נכון לעשות" },
  { name: "יישום בבית", text: "דף פעילות להדפסה ואתגר שבועי, לתרגול עם ההורים.", shot: "home", alt: "יישום בבית: דף מדבקות אין כניסה להדפסה" },
];

function Steps() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  // the tour drives itself until the visitor picks a stop (and never with reduced motion)
  useEffect(() => {
    if (paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => setActive((a) => (a + 1) % STEPS.length), 4500);
    return () => window.clearInterval(id);
  }, [paused]);

  const pick = (i: number) => {
    setActive(i);
    setPaused(true);
  };
  const step = STEPS[active];
  const desktopShot = active === 1 ? "d-traffic.webp" : `d-${step.shot}.webp`;
  const phoneShot = active === 1 ? "m-traffic.webp" : `m-${step.shot}.webp`;

  return (
    <section id="sales-steps" className="scroll-mt-24 overflow-hidden bg-foreground py-16 text-card md:py-24">
      <div className={wrap}>
        <div className="mx-auto max-w-[760px] text-center">
          <p className={cn(kicker, "text-card")}>סיור במשחק</p>
          <h2 className={cn(h2, "-mt-2 text-card")}>כל חוק הוא נסיעה קצרה עם חמש תחנות.</h2>
          <p className={cn(body, "mt-3 opacity-85")}>ככה זה נראה אצל הילד, במחשב ובפלאפון. לחצו על תחנה כדי לראות אותה.</p>
        </div>

        <div className="mt-12 grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <ol className="flex flex-col gap-2" role="tablist" aria-label="חמש התחנות של חוק">
            {STEPS.map((s, i) => {
              const on = i === active;
              return (
                <li key={s.name} role="presentation">
                  <button
                    type="button"
                    role="tab"
                    aria-selected={on}
                    aria-controls="tour-panel"
                    onClick={() => pick(i)}
                    className={cn(
                      "flex w-full items-start gap-4 rounded-[22px] p-4 text-right transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-sun md:p-5",
                      on ? "bg-card text-foreground" : "hover:bg-card/10",
                    )}
                  >
                    <span className={cn("flex size-11 shrink-0 items-center justify-center rounded-full text-[20px] font-bold", on ? "bg-brand-sun text-foreground" : "bg-card/15")}>{i + 1}</span>
                    <span>
                      <span className="block text-[20px] font-bold leading-tight md:text-[22px]">{s.name}</span>
                      <span className={cn("block overflow-hidden text-[16px] leading-relaxed transition-all", on ? "mt-1 max-h-24 opacity-90" : "max-h-0 opacity-0")}>{s.text}</span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>

          <div id="tour-panel" role="tabpanel" aria-live="polite" className="relative pb-4 pl-[13%]">
            <Laptop key={desktopShot} src={desktopShot} alt={step.alt} className="motion-safe:animate-fade-in-scale" />
            <Phone key={phoneShot} src={phoneShot} alt={step.alt + " (בפלאפון)"} className="absolute -bottom-4 left-0 w-[26%] rotate-[-3deg] motion-safe:animate-fade-up" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- the system on a phone ---------- */

const SCREENS = [
  { src: "m-member.webp", title: "דף בית אישי", text: "הילד ממשיך בדיוק מאיפה שעצר.", alt: "דף הבית של הילד: לאן נוסעים היום, והחוק שנפתח השבוע" },
  { src: "m-distance.webp", title: "משחקי נהיגה", text: "בכל חוק משחק אחר על הכביש.", alt: "משחק נהיגה: שומרים מרחק מהרכב שמלפנים" },
  { src: "m-forum.webp", title: "פורום ילדים מוגן", text: "שואלים, עוזרים, וכותב החוק עונה.", alt: "פורום הילדים וכללי הפורום" },
  { src: "m-account.webp", title: "רישיון חברתי", text: "חותמת על כל חוק שהושלם.", alt: "הרישיון החברתי של הילד עם חותמות" },
];

function Screens() {
  return (
    <section aria-labelledby="screens-title" className="overflow-hidden bg-surface py-16 md:py-24">
      <div className={wrap}>
        <div className="mx-auto max-w-[760px] text-center">
          <p className={kicker}>עובד גם בפלאפון</p>
          <h2 id="screens-title" className={cn(h2, "-mt-2")}>הכול במקום אחד, בכל מכשיר.</h2>
        </div>
        <ul className="mt-12 grid grid-cols-2 gap-x-5 gap-y-10 md:grid-cols-4 md:gap-8">
          {SCREENS.map((sc, i) => (
            <li key={sc.src} className={cn("text-center", i % 2 === 1 && "md:translate-y-10")}>
              <Phone src={sc.src} alt={sc.alt} className={cn("mx-auto w-full max-w-[250px]", i % 2 ? "rotate-[2deg]" : "rotate-[-2deg]")} />
              <p className="mt-5 text-[19px] font-bold text-primary md:text-[21px]">{sc.title}</p>
              <p className="mt-1 text-[15px] leading-snug md:text-[17px]">{sc.text}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

/* ---------- what's inside ---------- */

function Inside({ lessons, trialHref }: { lessons: SalesLesson[]; trialHref: string }) {
  const stats = [
    ["20", "חוקים חברתיים"],
    ["100", "שלבים קצרים"],
    ["20", "דפים להדפסה"],
    ["5", "שלבים בכל חוק"],
  ];
  return (
    <section id="sales-inside" className="scroll-mt-24 py-16 md:py-24">
      <div className={wrap}>
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-[700px] text-right">
            <p className={kicker}>מה במערכת</p>
            <h2 className={cn(h2, "-mt-2")}>20 חוקים שמלווים את הילד בכל מקום: בבית, בכיתה ובחצר.</h2>
          </div>
          <dl className="grid grid-cols-4 gap-3 text-center">
            {stats.map(([n, label]) => (
              <div key={label} className="rounded-[20px] bg-surface px-3 py-4">
                <dt className="sr-only">{label}</dt>
                <dd>
                  <span className="block text-[clamp(28px,2.6vw,40px)] font-bold leading-none text-primary">{n}</span>
                  <span className="mt-1 block text-[13px] leading-tight md:text-[15px]">{label}</span>
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <ul className="mt-10 grid grid-cols-2 gap-3 sm:grid-cols-4 md:gap-4 lg:grid-cols-5">
          {lessons.map((l) => {
            const free = l.number === 1;
            const body = (
              <>
                <span className="relative block aspect-[4/3] overflow-hidden rounded-[16px] bg-surface">
                  {l.image && <img src={l.image.src} alt="" className="size-full object-cover" />}
                  {free && <span className="absolute right-2 top-2 rounded-full bg-brand-sun px-2.5 py-0.5 text-[13px] font-bold">פתוח לכולם</span>}
                </span>
                <span className="block px-1 pb-1 pt-2 text-right">
                  <span className="block font-hand text-[22px] leading-tight">חוק מספר {l.number}</span>
                  <span className="block text-[17px] font-bold leading-tight text-primary">{l.title}</span>
                </span>
              </>
            );
            return (
              <li key={l.number}>
                {free ? (
                  <a href={trialHref} className={cn("block rounded-[22px] bg-card p-2 ring-2 ring-brand-sun transition-transform hover:-translate-y-1", softShadow)}>
                    {body}
                  </a>
                ) : (
                  <div className="rounded-[22px] bg-card p-2 ring-1 ring-mist/30">{body}</div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

/* ---------- who is behind it ---------- */

function Founder() {
  return (
    <section className="bg-surface py-16 md:py-24">
      <div className={cn(wrap, "grid items-center gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16")}>
        {/* Placeholder until there's a photo of Ruchi. */}
        <div className="relative mx-auto aspect-square w-full max-w-[380px]">
          <div className="absolute inset-0 rotate-[-4deg] rounded-[40px] bg-plate" />
          <div className="absolute inset-0 flex flex-col items-center justify-center rounded-[40px] border-2 border-dashed border-mist bg-card text-center">
            <span className="text-[64px] font-bold text-primary">ר״ס</span>
            <span className="mt-2 text-[15px] opacity-70">כאן תבוא תמונה של רוחי</span>
          </div>
        </div>
        <div className="text-right">
          <p className={kicker}>מי עומדת מאחורי השיטה</p>
          <h2 className={cn(h2, "-mt-2")}>רוחי סקיגן, קלינאית תקשורת</h2>
          <p className={cn(body, "mt-5")}>
            רוחי סקיגן היא קלינאית תקשורת ויזמת חינוכית. היא פוגשת ילדים בכל שבוע בקליניקה, בקבוצות תקשורת ובבתי ספר, ויוצרת משחקים טיפוליים ותוכן מקצועי להורים ולמטפלים.
          </p>
          <p className={cn(body, "mt-4")}>
            מתוך העבודה היום יומית עם ילדים נולדה שיטת כותב החוק: דרך פשוטה וברורה ללמד קודים חברתיים, שרוחי משתמשת בה כבר שנים. אחרי הספר "כותב החוק", השיטה מגיעה עכשיו גם כמערכת דיגיטלית שהילד עובר בעצמו.
          </p>
        </div>
      </div>
    </section>
  );
}

/* ---------- price, against one therapy session ---------- */

function Price({ onJoin }: { onJoin: () => void }) {
  const included = [
    "גישה ל־20 החוקים, חוק חדש בכל שבוע",
    "סרטונים, משחקי נהיגה ותרגול בכל חוק",
    "דף פעילות להדפסה ואתגר שבועי לבית",
    "פורום ילדים מוגן, עם תשובות של כותב החוק",
    "רישיון חברתי שמתמלא בחותמות לאורך הדרך",
  ];
  return (
    <section id="sales-price" className="scroll-mt-24 py-16 md:py-24">
      <div className={wrap}>
        <div className="mx-auto max-w-[820px] text-center">
          <p className={kicker}>המחיר</p>
          <h2 className={cn(h2, "-mt-2")}>מערכת שלמה, במחיר של פחות מחצי פגישת טיפול.</h2>
          <p className={cn(body, "mt-5")}>
            פגישת טיפול אחת עולה להורים בדרך כלל 300 עד 400 ₪. כותב החוק נותן לילד ליווי של 20 שבועות, עם תרגול שאפשר לחזור אליו בכל יום. הוא לא בא במקום טיפול, והוא מצוין גם כתרגול בין הפגישות.
          </p>
        </div>

        <div className="mx-auto mt-12 grid max-w-[980px] items-stretch gap-5 md:grid-cols-[0.8fr_1.2fr]">
          <div className="flex flex-col justify-center rounded-[32px] border-2 border-dashed border-mist bg-card p-7 text-right opacity-90">
            <p className="text-[18px] font-bold">פגישת טיפול אחת</p>
            <p className="mt-2 text-[clamp(34px,3.2vw,48px)] font-bold leading-none"><span dir="ltr">300–400</span> ₪</p>
            <p className="mt-3 text-[17px] leading-relaxed">כ־45 דקות, פעם אחת.</p>
          </div>

          <div className="relative overflow-hidden rounded-[32px] bg-card p-7 text-right ring-4 ring-primary md:p-9">
            <span className="absolute left-5 top-5 rounded-full bg-brand-sun px-3 py-1 text-[15px] font-bold">מחיר השקה</span>
            <p className="text-[20px] font-bold text-primary">כותב החוק</p>
            <p className="mt-2 flex items-baseline gap-3">
              <span className="text-[clamp(52px,5vw,76px)] font-bold leading-none text-primary">{PRICE} ₪</span>
              <s className="text-[22px] opacity-60">{FULL_PRICE} ₪</s>
            </p>
            <p className="mt-2 text-[16px] opacity-80">תשלום אחד לשנה שלמה, בלי חידוש אוטומטי</p>
            <ul className="mt-6 flex flex-col gap-3">
              {included.map((it) => (
                <li key={it} className="flex items-start gap-3 text-[17px] md:text-[18px]">
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-4" strokeWidth={3.5} />
                  </span>
                  {it}
                </li>
              ))}
            </ul>
            <BuyButton onClick={onJoin} className="mt-8 w-full" label="אני רוצה את כותב החוק" />
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------- questions ---------- */

const FAQ: [string, string][] = [
  ["למי זה מתאים?", "לילדים שרוצים ללמוד ולתרגל קודים חברתיים בצורה ברורה ומדורגת, ולהורים שמחפשים שפה משותפת וכלים לבית."],
  ["אפשר לנסות לפני שקונים?", "כן. החוק הראשון, שמירת פרטיות, פתוח לכולם עם כל חמשת השלבים, בלי הרשמה."],
  ["איך החוקים נפתחים?", "מיד אחרי הרכישה נפתח החוק השני, ומשם נפתח חוק חדש בכל שבוע, לפי יום ההצטרפות של הילד. ככה יש זמן לתרגל כל חוק בבית."],
  ["זה מנוי מתחדש?", "לא. משלמים פעם אחת ומקבלים גישה למערכת לשנה שלמה. אין חידוש אוטומטי ואין חיובים נוספים."],
  ["צריך שהורה יישב ליד הילד?", "הילד יכול לעבור את השלבים לבד. בשלב יישום בבית יש דף פעילות ואתגר שבועי שכדאי לעשות יחד."],
  ["הפורום בטוח לילדים?", "הפורום מנוהל ויש לו כללים ברורים. אסור לשתף בו פרטים אישיים, וכותב החוק עונה בו בעצמו."],
];

function Faq() {
  return (
    <section id="sales-faq" className="scroll-mt-24 bg-surface py-16 md:py-24">
      <div className={cn(wrap, "max-w-[900px]")}>
        <div className="text-center">
          <p className={kicker}>שאלות ותשובות</p>
          <h2 className={cn(h2, "-mt-2")}>מה עוד חשוב לדעת</h2>
        </div>
        <div className="mt-10 flex flex-col gap-3">
          {FAQ.map(([q, a]) => (
            <details key={q} className="group rounded-[24px] bg-card px-6 py-5 text-right open:shadow-[3px_9px_24px_0_hsl(var(--mist)/0.35)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-[19px] font-bold md:text-[21px]">
                {q}
                <ChevronDown className="size-6 shrink-0 text-primary transition-transform group-open:rotate-180" />
              </summary>
              <p className="mt-3 text-[17px] leading-relaxed md:text-[18px]">{a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------- last call ---------- */

function FinalCta({ onJoin, trialHref }: { onJoin: () => void; trialHref: string }) {
  return (
    <section className="py-16 md:py-24">
      <div className={wrap}>
        <div className="relative overflow-hidden rounded-[40px] bg-brand-sun px-6 py-12 text-center md:px-16 md:py-16">
          <img src="./assets/snail.png" alt="" className="absolute bottom-4 left-6 w-[70px] opacity-90 motion-safe:animate-bob md:w-[96px]" />
          <h2 className={h2}>יוצאים לדרך?</h2>
          <p className={cn(body, "mx-auto mt-4 max-w-[36em]")}>מתחילים בחוק הראשון בחינם, וממשיכים לכל 20 החוקים במחיר השקה.</p>
          <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <BuyButton onClick={onJoin} />
            <TrialLink href={trialHref} className="bg-card/60" />
          </div>
        </div>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="border-t border-mist/30 py-8">
      <div className={cn(wrap, "flex flex-col items-center justify-between gap-4 text-[15px] md:flex-row")}>
        <KotevLogo className="h-10 w-auto" />
        <p className="opacity-80">כותב החוק · השיטה של רוחי סקיגן</p>
      </div>
    </footer>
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
