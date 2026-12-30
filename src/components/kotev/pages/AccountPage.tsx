import { useState, type FormEvent, type ReactNode } from "react";
import { Bell, CalendarDays, Check, Download, Lock } from "lucide-react";

import { cn } from "@/lib/utils";
import type { Access, Progress } from "@/lib/progress";
import { ParentsIcon, PrintIcon } from "../icons";
import { softCard, softShadow } from "../steps/StepParts";
import type { Lesson } from "./LessonsPage";

/*
 * "החשבון שלי": for the child and the parent together.
 *  - Phones only: shortcuts to the printables and the parents' guide (the phone tab bar has room for four pages).
 *  - "הרישיון החברתי": the child's driving licence on the social road: name, since when, the level reached,
 *    and a stamp for every law finished. (The home page tells where the child is; this is who they are.)
 *  - "הגישה שלי למערכת": paid once, no subscription: laws opened so far, the payment and the invoice to download.
 *  - "הקצב שלי": one law a week from the child's own sign-up day, the next dates, and whether the child keeps up.
 *  - "הפרטים שלנו" and "התראות להורה": kept in this browser until there are real accounts.
 * Sizes are px on mobile/tablet and vw on desktop (px / 19.2 from the 1920 frame), like the home page.
 */

const DAY = 86_400_000;
const DETAILS_KEY = "kotev-account-v1";
/** The yearly price (an example until the payment system is connected), and how long it opens the site. */
const PRICE = 150;

type Details = { child: string; parent: string; email: string; phone: string; mailNewLaw: boolean; mailChallenge: boolean };

function loadDetails(childName: string): Details {
  const base: Details = { child: childName, parent: "", email: "", phone: "", mailNewLaw: true, mailChallenge: false };
  try {
    return { ...base, ...(JSON.parse(window.localStorage.getItem(DETAILS_KEY) ?? "{}") as Partial<Details>) };
  } catch {
    return base;
  }
}

function saveDetails(d: Details) {
  try {
    window.localStorage.setItem(DETAILS_KEY, JSON.stringify(d));
  } catch {
    // Storage blocked: the details last until the page is closed.
  }
}

/** The child's name as the parent set it on the account page (or the given default). */
export function savedChildName(fallback: string) {
  return loadDetails(fallback).child.trim() || fallback;
}

/** The laws to finish for the next level on the licence (null at the top level). */
function nextLevelIn(done: number, total: number) {
  const step = [2, 6, 12, total].find((n) => n > done);
  return step == null ? null : step - done;
}

/** The level on the licence grows with the laws finished. */
function levelFor(done: number, total: number) {
  if (done >= total) return "נהג מצטיין";
  if (done >= 12) return "נהג ותיק";
  if (done >= 6) return "נהג מנוסה";
  if (done >= 2) return "נהג בדרך";
  return "נהג חדש";
}

const dateFmt = new Intl.DateTimeFormat("he-IL", { day: "numeric", month: "numeric", year: "numeric" });
const shortFmt = new Intl.DateTimeFormat("he-IL", { weekday: "short", day: "numeric", month: "numeric" });
const weekdayFmt = new Intl.DateTimeFormat("he-IL", { weekday: "long" });

const sunButton =
  "w-full rounded-full bg-brand-sun p-4 text-[18px] font-bold transition-[filter,transform] duration-200 hover:brightness-[1.04] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.99] md:text-[22px] lg:p-[0.9vw] lg:text-[1.25vw]";

/** A stand-in invoice number from the payment day, until the payment system issues the real one. */
function invoiceNumber(paidAt: number) {
  const d = new Date(paidAt);
  return `${d.getFullYear()}-${String(Math.floor(paidAt / 1000) % 100000).padStart(5, "0")}`;
}

type Invoice = { number: string; paidAt: number; amount: number; childName: string; parentName: string };

const escapeHtml = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

/**
 * Opens the invoice as a page ready to print or save as PDF. A stand-in: once payments are connected,
 * this button downloads the invoice the payment system issued.
 */
function openInvoice(inv: Invoice) {
  const html = `<!DOCTYPE html><html dir="rtl" lang="he"><head><meta charset="utf-8"><title>חשבונית ${inv.number}</title>
<style>body{font-family:Arial,sans-serif;color:#286B85;max-width:640px;margin:48px auto;padding:0 24px}h1{color:#EC6F59;margin:0 0 4px}
table{width:100%;border-collapse:collapse;margin-top:28px}td,th{padding:12px;border-bottom:1px solid #B5E4ED;text-align:right}
.total td{font-weight:bold;font-size:18px;border-bottom:none}.muted{opacity:.7;font-size:14px}</style></head><body>
<h1>כותב החוק</h1><p class="muted">חשבונית מס קבלה (לדוגמה) · מספר ${escapeHtml(inv.number)}</p>
<p>תאריך: ${dateFmt.format(inv.paidAt)}<br>לכבוד: ${escapeHtml(inv.parentName || "ההורה")}</p>
<table><tr><th>פריט</th><th>סכום</th></tr>
<tr><td>גישה לשנה למערכת כותב החוק עבור ${escapeHtml(inv.childName)}</td><td>${inv.amount} ₪</td></tr>
<tr class="total"><td>סה"כ שולם</td><td>${inv.amount} ₪</td></tr></table>
<p class="muted">שולם בכרטיס אשראי.</p><script>window.onload=()=>window.print()</script></body></html>`;
  const url = URL.createObjectURL(new Blob([html], { type: "text/html" }));
  window.open(url, "_blank", "noopener");
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** The title band: a handwritten hello over the coral title, like the home page. */
export function AccountBanner({ userName }: { userName: string }) {
  return (
    <header className="flex h-full flex-col justify-center text-right motion-safe:animate-fade-up">
      <p className="font-hand text-[30px] leading-normal md:text-[44px] lg:text-[2.6vw]">שלום {userName},</p>
      <h1 className="-mt-3 whitespace-nowrap pb-[0.1em] text-[38px] font-bold leading-[1.1] text-primary md:-mt-4 md:text-[64px] lg:-mt-[1.1vw] lg:text-[3.8vw]">
        החשבון שלי
      </h1>
    </header>
  );
}

const card = cn("rounded-[24px] bg-card sm:rounded-[32px] lg:rounded-[1.667vw]", softCard, softShadow);
const sectionTitle = "text-[24px] font-bold leading-tight md:text-[30px] lg:text-[1.667vw]";
const small = "text-[15px] md:text-[18px] lg:text-[1.05vw]";

type AccountPageProps = {
  childName: string;
  points: number;
  lessons: Lesson[];
  progress: Progress;
  access: Access;
  /** When the child signed up (null: not signed up, law 1 only). */
  signedUpAt: number | null;
  /** The child's name was saved: the rail, the tab bar and the greetings show it right away. */
  onNameChange?: (name: string) => void;
  /** Demo: leave the bought access, back to the sales page. */
  onLogout?: () => void;
};

export function AccountPage({ childName, points, lessons, progress, access, signedUpAt, onNameChange, onLogout }: AccountPageProps) {
  const [details, setDetails] = useState(() => loadDetails(childName));

  const save = (d: Details) => {
    setDetails(d);
    saveDetails(d);
    onNameChange?.(d.child.trim());
  };
  const name = details.child.trim() || childName;

  return (
    <div className="flex flex-col gap-8 px-4 pb-12 pt-6 md:gap-10 md:px-8 md:pt-10 lg:gap-[2.2vw] lg:px-[3.5vw] lg:pb-[3vw] lg:pt-[2.6vw]">
      <PhoneMore />

      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1.35fr_1fr] lg:gap-[1.667vw]">
        <Licence name={name} points={points} lessons={lessons} done={progress.done} signedUpAt={signedUpAt} />
        <Subscription access={access} signedUpAt={signedUpAt} childName={name} parentName={details.parent} total={lessons.length} />
      </div>

      <div className="grid gap-4 md:gap-6 lg:grid-cols-[1fr_1.35fr] lg:gap-[1.667vw]">
        <Pace lessons={lessons} access={access} progress={progress} signedUpAt={signedUpAt} />
        <div className="flex flex-col gap-4 md:gap-6 lg:gap-[1.667vw]">
          <DetailsForm details={details} onSave={save} />
          <Notifications details={details} onChange={save} />
        </div>
      </div>

      {onLogout && (
        <button
          type="button"
          onClick={onLogout}
          className="self-center rounded-full px-5 py-2 text-[16px] underline-offset-4 opacity-80 hover:underline md:text-[18px] lg:text-[1vw]"
        >
          יציאה מהמערכת (לדוגמה: חזרה לעמוד המכירה)
        </button>
      )}
    </div>
  );
}

/** The child's licence on the social road: the signature card of the page. */
function Licence({ name, points, lessons, done, signedUpAt }: { name: string; points: number; lessons: Lesson[]; done: number[]; signedUpAt: number | null }) {
  const level = levelFor(done.length, lessons.length);
  return (
    <section aria-labelledby="licence-title" className={cn(card, "relative overflow-hidden p-5 motion-safe:animate-fade-up md:p-8 lg:p-[2vw]")}>
      {/* the licence's soft guilloche: two light road arcs behind the details */}
      <svg aria-hidden="true" viewBox="0 0 400 240" preserveAspectRatio="none" className="pointer-events-none absolute inset-0 size-full text-progress-track/25">
        <path d="M-20 250 C 120 190, 260 290, 420 210" fill="none" stroke="currentColor" strokeWidth="18" strokeLinecap="round" />
      </svg>

      <div className="relative">
        <div className="flex items-center justify-between gap-3">
          <h2 id="licence-title" className={sectionTitle}>הרישיון החברתי שלי</h2>
          <span className="shrink-0 rounded-full bg-brand-sun px-3 py-1 text-[14px] font-bold md:px-4 md:text-[17px] lg:px-[0.9vw] lg:py-[0.25vw] lg:text-[0.95vw]">{level}</span>
        </div>

        <div className="mt-5 flex items-center gap-4 md:mt-7 md:gap-7 lg:mt-[1.6vw] lg:gap-[1.6vw]">
          <div
            aria-hidden="true"
            className="flex size-[84px] shrink-0 items-center justify-center rounded-[22px] bg-primary text-[44px] font-bold text-primary-foreground md:size-[120px] md:rounded-[30px] md:text-[62px] lg:size-[6.25vw] lg:rounded-[1.6vw] lg:text-[3.3vw]"
          >
            {name.trim().charAt(0) || "?"}
          </div>
          <dl className="grid min-w-0 flex-1 grid-cols-2 gap-x-4 gap-y-3 md:gap-x-8 lg:gap-x-[1.6vw] lg:gap-y-[0.8vw]">
            <Field label="שם הנהג" value={name} wide />
            <Field label="נוסע מאז" value={signedUpAt == null ? "תקופת ניסיון" : dateFmt.format(signedUpAt)} />
            <Field label="חלזונות" value={String(points)} />
          </dl>
        </div>

        <div className="mt-6 md:mt-8 lg:mt-[1.8vw]">
          <p className={small}>
            חותמות: <strong>{done.length}</strong> מתוך {lessons.length} חוקים
          </p>
          <ol className="mt-2.5 grid grid-cols-10 gap-1.5 md:gap-2.5 lg:mt-[0.6vw] lg:gap-[0.55vw]" aria-label="חותמות על חוקים שסיימתי">
            {lessons.map((l) => {
              const stamped = done.includes(l.number);
              return (
                <li
                  key={l.number}
                  title={`חוק ${l.number}: ${l.title}`}
                  aria-label={`חוק ${l.number}${stamped ? ", הושלם" : ""}`}
                  className={cn(
                    "flex aspect-square items-center justify-center rounded-full text-[12px] font-bold md:text-[16px] lg:text-[0.85vw]",
                    stamped ? "bg-primary text-primary-foreground" : "border-2 border-dashed border-progress-track text-foreground/45",
                  )}
                >
                  {stamped ? <Check className="size-[55%]" strokeWidth={3} /> : l.number}
                </li>
              );
            })}
          </ol>
          {nextLevelIn(done.length, lessons.length) != null && (
            <p className="mt-3 text-[14px] opacity-80 md:text-[17px] lg:mt-[0.8vw] lg:text-[0.95vw]">
              עוד {nextLevelIn(done.length, lessons.length) === 1 ? "חוק אחד" : `${nextLevelIn(done.length, lessons.length)} חוקים`} והרישיון עולה דרגה: {levelFor(done.length + nextLevelIn(done.length, lessons.length)!, lessons.length)}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

function Field({ label, value, wide }: { label: string; value: string; wide?: boolean }) {
  return (
    <div className={cn("min-w-0", wide && "col-span-2")}>
      <dt className="text-[13px] opacity-75 md:text-[16px] lg:text-[0.86vw]">{label}</dt>
      <dd className={cn("truncate font-bold leading-tight", wide ? "text-[24px] md:text-[34px] lg:text-[1.9vw]" : "text-[18px] md:text-[24px] lg:text-[1.3vw]")}>{value}</dd>
    </div>
  );
}

/** The yearly subscription: paid once, opens the site for a year, and doesn't renew by itself. */
const YEAR_MS = 365 * 24 * 60 * 60 * 1000;

function Subscription({ access, signedUpAt, childName, parentName, total }: { access: Access; signedUpAt: number | null; childName: string; parentName: string; total: number }) {
  if (!access.signedUp || signedUpAt == null) {
    return (
      <section aria-labelledby="sub-title" className={cn(card, "flex flex-col gap-5 p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] md:p-8 lg:gap-[1.2vw] lg:p-[2vw]")}>
        <div className="flex items-center justify-between gap-3">
          <h2 id="sub-title" className={sectionTitle}>הגישה למערכת</h2>
          <Pill className="bg-surface">חוק 1 לניסיון</Pill>
        </div>
        <p className={small}>החוק הראשון פתוח לכולם, כדי להכיר את הדרך. אחרי הרכישה נפתח החוק השני, ומשם חוק חדש בכל שבוע.</p>
        <p className="leading-none">
          <span className="text-[44px] font-bold text-primary md:text-[64px] lg:text-[3.8vw]">{PRICE} ₪</span>
          <span className="text-[20px] md:text-[28px] lg:text-[1.667vw]"> לשנה, בלי חידוש</span>
        </p>
        <a href="#home" className={cn(sunButton, "mt-auto text-center")}>לרכישה</a>
      </section>
    );
  }

  const invoice = { number: invoiceNumber(signedUpAt), paidAt: signedUpAt, amount: PRICE, childName, parentName };

  return (
    <section aria-labelledby="sub-title" className={cn(card, "flex flex-col gap-5 p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:80ms] md:p-8 lg:gap-[1.2vw] lg:p-[2vw]")}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="sub-title" className={sectionTitle}>הגישה שלי למערכת</h2>
        <Pill className="bg-lime">פעילה</Pill>
      </div>

      <div>
        <p className={small}>חוקים שנפתחו לי</p>
        <p className="text-[34px] font-bold leading-tight text-primary md:text-[44px] lg:text-[2.5vw]">
          {access.open} מתוך {total}
        </p>
        <div className="mt-2 h-2.5 overflow-hidden rounded-full bg-progress-track md:h-3 lg:mt-[0.5vw] lg:h-[0.625vw]" role="presentation">
          <div className="h-full rounded-full bg-primary transition-[width] duration-700" style={{ width: `${(access.open / total) * 100}%` }} />
        </div>
        <p className="mt-1.5 text-[14px] opacity-80 md:text-[17px] lg:mt-[0.4vw] lg:text-[0.95vw]">
          {access.nextInDays == null ? "כל החוקים פתוחים." : `החוק הבא נפתח בעוד ${access.nextInDays} ימים.`}
        </p>
      </div>

      <dl className="grid grid-cols-2 gap-3 rounded-[16px] bg-surface p-4 md:p-5 lg:gap-[0.8vw] lg:rounded-[1vw] lg:p-[1.1vw]">
        <Field label="תאריך הרכישה" value={dateFmt.format(signedUpAt)} />
        <Field label="הגישה בתוקף עד" value={dateFmt.format(signedUpAt + YEAR_MS)} />
        <Field label="סכום" value={`${PRICE} ₪`} />
        <Field label="מספר חשבונית" value={invoice.number} />
        <Field label="אמצעי תשלום" value="כרטיס אשראי" />
        <Field label="חידוש אוטומטי" value="לא" />
      </dl>

      <button
        type="button"
        onClick={() => openInvoice(invoice)}
        className="group mt-auto flex w-full items-center justify-center gap-2 rounded-full border-2 border-primary p-3 text-[18px] font-bold text-primary transition-colors hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 md:text-[20px] lg:gap-[0.5vw] lg:p-[0.7vw] lg:text-[1.1vw]"
      >
        <Download aria-hidden="true" className="size-5 lg:size-[1.15vw]" />
        הורדת החשבונית
      </button>
    </section>
  );
}

/** The pace: one law a week from the sign-up day, the next dates, and whether the child keeps up. */
function Pace({ lessons, access, progress, signedUpAt }: { lessons: Lesson[]; access: Access; progress: Progress; signedUpAt: number | null }) {
  const now = Date.now();
  const next = access.nextInDays == null ? [] : lessons.slice(access.open, access.open + 3).map((l, i) => ({ lesson: l, at: now + (access.nextInDays! + 7 * i) * DAY }));
  const behind = Array.from({ length: access.open }, (_, i) => i + 1).filter((n) => !progress.done.includes(n)).length;

  return (
    <section aria-labelledby="pace-title" className={cn(card, "flex flex-col gap-5 p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:140ms] md:p-8 lg:gap-[1.2vw] lg:p-[2vw]")}>
      <h2 id="pace-title" className={cn(sectionTitle, "flex items-center gap-2 lg:gap-[0.6vw]")}>
        <CalendarDays aria-hidden="true" className="size-6 text-primary lg:size-[1.4vw]" />
        הקצב שלי
      </h2>

      <div className="grid grid-cols-2 gap-3 lg:gap-[0.8vw]">
        <Stat value={access.open} label={`חוקים פתוחים מתוך ${lessons.length}`} />
        <Stat value={progress.done.length} label="חוקים שסיימתי" />
      </div>

      <p className={cn(small, "rounded-[16px] p-3 md:p-4 lg:rounded-[1vw] lg:p-[0.9vw]", behind <= 1 ? "bg-lime/60" : "bg-brand-sun/45")}>
        {behind === 0 ? "סיימת את כל החוקים שפתוחים לך. כל הכבוד!" : behind === 1 ? "אתה בדיוק בקצב: חוק אחד פתוח לך עכשיו." : `יש לך ${behind} חוקים פתוחים שעוד לא סיימת. אפשר להשלים אותם בקצב שלך.`}
      </p>

      {next.length > 0 && (
        <div>
          <p className={small}>
            חוק חדש נפתח בכל שבוע{signedUpAt != null && <>, ב{weekdayFmt.format(signedUpAt)}</>}:
          </p>
          <ul className="mt-1 divide-y divide-progress-track/60">
            {next.map(({ lesson, at }) => (
              <li key={lesson.number} className="flex items-center justify-between gap-3 py-2.5 lg:py-[0.6vw]">
                <span className={cn(small, "flex min-w-0 items-center gap-2 lg:gap-[0.5vw]")}>
                  <Lock aria-hidden="true" className="size-4 shrink-0 opacity-60 lg:size-[0.9vw]" />
                  <span className="truncate">
                    חוק {lesson.number}: <strong>{lesson.title}</strong>
                  </span>
                </span>
                <span className={cn(small, "shrink-0 opacity-80")}>{shortFmt.format(at)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="rounded-[16px] bg-surface p-3 md:p-4 lg:rounded-[1vw] lg:p-[0.9vw]">
      <p className="text-[36px] font-bold leading-none text-primary md:text-[48px] lg:text-[2.7vw]">{value}</p>
      <p className="mt-1 text-[14px] md:text-[17px] lg:text-[0.95vw]">{label}</p>
    </div>
  );
}

function Pill({ className, children }: { className?: string; children: ReactNode }) {
  return <span className={cn("shrink-0 rounded-full px-3 py-1 text-[14px] font-bold md:px-4 md:text-[17px] lg:px-[0.9vw] lg:py-[0.25vw] lg:text-[0.95vw]", className)}>{children}</span>;
}

/** Phones have only four tabs, so the printables and the parents' guide live here, at the top of the page. */
function PhoneMore() {
  const links = [
    { href: "/printables", label: "קבצים להדפסה", Icon: PrintIcon },
    { href: "/parents", label: "הדרכה להורים", Icon: ParentsIcon },
  ];
  return (
    <nav aria-label="עוד באתר" className="grid grid-cols-2 gap-3 md:hidden">
      {links.map(({ href, label, Icon }) => (
        <a
          key={href}
          href={href}
          className={cn(card, "flex items-center gap-3 p-4 text-[17px] font-bold active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring")}
        >
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full bg-surface">
            <Icon className="size-6 text-primary" />
          </span>
          {label}
        </a>
      ))}
    </nav>
  );
}

function DetailsForm({ details, onSave }: { details: Details; onSave: (d: Details) => void }) {
  const [draft, setDraft] = useState(details);
  const [saved, setSaved] = useState(false);
  const set = (key: keyof Details) => (e: { target: { value: string } }) => (setDraft({ ...draft, [key]: e.target.value }), setSaved(false));
  const submit = (e: FormEvent) => {
    e.preventDefault();
    onSave(draft);
    setSaved(true);
  };

  return (
    <section aria-labelledby="details-title" className={cn(card, "p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:140ms] md:p-8 lg:p-[2vw]")}>
      <h2 id="details-title" className={sectionTitle}>הפרטים שלנו</h2>
      <form onSubmit={submit} className="mt-5 grid gap-4 md:grid-cols-2 md:gap-x-6 lg:mt-[1.2vw] lg:gap-x-[1.25vw] lg:gap-y-[1vw]">
        <Input label="שם הילד" value={draft.child} onChange={set("child")} autoComplete="off" />
        <Input label="שם ההורה" value={draft.parent} onChange={set("parent")} autoComplete="name" />
        <Input label="מייל ההורה" type="email" dir="ltr" value={draft.email} onChange={set("email")} autoComplete="email" />
        <Input label="טלפון" type="tel" dir="ltr" value={draft.phone} onChange={set("phone")} autoComplete="tel" />
        <div className="flex items-center gap-4 md:col-span-2 lg:gap-[1vw]">
          <button
            type="submit"
            className="rounded-full bg-primary px-8 py-3 text-[18px] font-bold text-primary-foreground transition-[filter,transform] duration-200 hover:brightness-[1.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.99] md:text-[20px] lg:px-[2vw] lg:py-[0.7vw] lg:text-[1.1vw]"
          >
            שמירה
          </button>
          <p role="status" className={cn(small, "flex items-center gap-1.5 transition-opacity", saved ? "opacity-100" : "opacity-0")}>
            <Check aria-hidden="true" className="size-5 text-primary lg:size-[1.1vw]" />
            נשמר
          </p>
        </div>
      </form>
    </section>
  );
}

function Input({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <label className="flex flex-col gap-1.5 lg:gap-[0.35vw]">
      <span className={small}>{label}</span>
      <input
        {...props}
        className="h-12 rounded-[14px] border border-border/70 bg-background px-4 text-right text-[17px] text-foreground outline-none transition-shadow placeholder:text-foreground/40 focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-ring/40 md:h-14 md:text-[19px] lg:h-[2.9vw] lg:rounded-[0.8vw] lg:px-[0.9vw] lg:text-[1vw]"
      />
    </label>
  );
}

function Notifications({ details, onChange }: { details: Details; onChange: (d: Details) => void }) {
  return (
    <section aria-labelledby="notify-title" className={cn(card, "p-5 motion-safe:animate-fade-up motion-safe:[animation-delay:200ms] md:p-8 lg:p-[2vw]")}>
      <h2 id="notify-title" className={cn(sectionTitle, "flex items-center gap-2 lg:gap-[0.6vw]")}>
        <Bell aria-hidden="true" className="size-6 text-primary lg:size-[1.4vw]" />
        התראות להורה
      </h2>
      <div className="mt-5 flex flex-col gap-3 lg:mt-[1.2vw] lg:gap-[0.8vw]">
        <Toggle checked={details.mailNewLaw} onChange={(v) => onChange({ ...details, mailNewLaw: v })}>
          מייל כשנפתח חוק חדש
        </Toggle>
        <Toggle checked={details.mailChallenge} onChange={(v) => onChange({ ...details, mailChallenge: v })}>
          תזכורת לאתגר השבוע בבית
        </Toggle>
      </div>
    </section>
  );
}

function Toggle({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-[52px] cursor-pointer items-center justify-between gap-4 rounded-[16px] bg-surface px-4 py-3 lg:min-h-[2.9vw] lg:rounded-[1vw] lg:px-[0.9vw] lg:py-[0.6vw]">
      <span className={small}>{children}</span>
      <input type="checkbox" role="switch" checked={checked} onChange={(e) => onChange(e.target.checked)} className="peer sr-only" />
      <span
        aria-hidden="true"
        className="relative h-7 w-12 shrink-0 rounded-full bg-progress-track transition-colors peer-checked:bg-primary peer-focus-visible:ring-2 peer-focus-visible:ring-ring peer-focus-visible:ring-offset-2 lg:h-[1.5vw] lg:w-[2.6vw] [&>span]:peer-checked:-translate-x-5 lg:[&>span]:peer-checked:-translate-x-[1.1vw]"
      >
        <span className="absolute right-1 top-1 size-5 rounded-full bg-card shadow transition-transform lg:right-[0.2vw] lg:top-[0.2vw] lg:size-[1.1vw]" />
      </span>
    </label>
  );
}
