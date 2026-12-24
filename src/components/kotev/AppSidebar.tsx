import { useEffect, useRef, useState, type ComponentType, type SVGProps } from "react";

import { cn } from "@/lib/utils";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  ForumIcon,
  HomeIcon,
  KotevLogo,
  LessonsIcon,
  LogoutIcon,
  ParentsIcon,
  PrintIcon,
  SettingsIcon,
} from "./icons";

/*
 * Sizing: tablet and mobile are in px. On desktop the rail is always exactly 100vh tall
 * and never scrolls, so it is drawn as one unit, --rail, that keeps the Figma frame's
 * 266:1080 proportions: --rail = max(13.854vw, 24.63vh), i.e. 266px on the 1920x1080
 * frame. Every rail size is a fraction of --rail (px / 266), and the vertical gaps are
 * flex-grow spacers weighted by their Figma heights, so the free height is shared out
 * in the same proportions as the design.
 */

type NavItem = {
  label: string;
  href: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  /** Icons drawn on a 36px canvas already include their own padding. */
  fullSize?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  { label: "דף הבית", href: "/", icon: HomeIcon },
  { label: "שיעורים", href: "#lessons", icon: LessonsIcon },
  { label: "פורום לילדים", href: "#forum", icon: ForumIcon, fullSize: true },
  { label: "קבצים להדפסה", href: "/printables", icon: PrintIcon },
  { label: "הדרכה להורים", href: "/parents", icon: ParentsIcon },
  { label: "הגדרות", href: "/settings", icon: SettingsIcon, fullSize: true },
];

export type SidebarUser = {
  name: string;
  points: number;
};

type AppSidebarProps = {
  user: SidebarUser;
  /** The nav item of the page being shown is drawn highlighted. */
  activeHref?: string;
  onLogout?: () => void;
};

type Variant = "rail" | "drawer";

const SNAIL_SRC = "./assets/snail.png";

/* Shared size sets: "drawer" is the tablet/mobile menu (px), "rail" is the desktop rail (vw). */
const SIZES = {
  drawer: {
    pill: "w-[211px] py-2 pe-2 ps-4 text-[20px]",
    iconBox: "size-9",
    icon: "size-6",
    nav: "mt-8 gap-3",
    spacer: "h-8",
    footer: "w-[211px] gap-[30px]",
    logout: "h-10 py-0",
    divider: "h-0.5 w-[200px]",
    profile: "w-[167px]",
    badge: "h-[49px] min-w-[90px] gap-1 p-2 text-[20px]",
    badgeSnail: "w-[42px]",
    name: "mt-[15px] text-[35px] leading-[37px]",
    greeting: "-mb-[5px] text-[16px] leading-[37px]",
  },
  rail: {
    pill: "w-[calc(var(--rail)*0.79323)] py-[calc(var(--rail)*0.03008)] pe-[calc(var(--rail)*0.03008)] ps-[calc(var(--rail)*0.06015)] text-[length:calc(var(--rail)*0.07519)]",
    iconBox: "size-[calc(var(--rail)*0.13534)]",
    icon: "size-[calc(var(--rail)*0.09023)]",
    nav: "grow-[132] justify-between",
    spacer: "grow-[62]",
    footer: "w-[calc(var(--rail)*0.79323)] gap-[calc(var(--rail)*0.11278)]",
    logout: "h-[calc(var(--rail)*0.15038)] py-0",
    divider: "h-[calc(var(--rail)*0.00752)] w-[calc(var(--rail)*0.75188)]",
    profile: "w-[calc(var(--rail)*0.62782)]",
    badge: "h-[calc(var(--rail)*0.18421)] min-w-[calc(var(--rail)*0.33835)] gap-[calc(var(--rail)*0.01504)] p-[calc(var(--rail)*0.03008)] text-[length:calc(var(--rail)*0.07519)]",
    badgeSnail: "w-[calc(var(--rail)*0.15789)]",
    name: "mt-[calc(var(--rail)*0.05639)] text-[length:calc(var(--rail)*0.13158)] leading-[calc(var(--rail)*0.13910)]",
    greeting: "-mb-[calc(var(--rail)*0.01880)] text-[length:calc(var(--rail)*0.06015)] leading-[calc(var(--rail)*0.13910)]",
  },
} as const;

function PointsBadge({ points, className, snailClassName }: { points: number; className?: string; snailClassName?: string }) {
  // Each new point pops the badge and floats a small "+1" up from it.
  const prev = useRef(points);
  const [gain, setGain] = useState<{ id: number; n: number } | null>(null);
  useEffect(() => {
    const diff = points - prev.current;
    prev.current = points;
    if (diff > 0) setGain((g) => ({ id: (g?.id ?? 0) + 1, n: diff }));
  }, [points]);
  useEffect(() => {
    if (!gain) return;
    const t = window.setTimeout(() => setGain(null), 1100);
    return () => window.clearTimeout(t);
  }, [gain]);

  return (
    <div
      key={gain?.id ?? 0}
      dir="ltr"
      className={cn(
        "relative flex items-center justify-center rounded-full bg-card leading-none",
        gain && "motion-safe:animate-pop",
        className,
      )}
      aria-label={`${points} חלזונות`}
      aria-live="polite"
    >
      <span>{points}</span>
      <img src={SNAIL_SRC} alt="" className={cn("aspect-[56/55] shrink-0 object-contain", snailClassName)} />
      {gain && (
        <span
          aria-hidden="true"
          className="pointer-events-none absolute -top-1 left-1/2 -translate-x-1/2 font-bold text-primary motion-safe:animate-float-away"
        >
          +{gain.n}
        </span>
      )}
    </div>
  );
}

const pillBase =
  "group/pill flex items-center justify-between rounded-full bg-sidebar-accent leading-none text-sidebar-foreground transition-[background-color,transform] duration-200 hover:bg-card/60 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function NavPill({ item, variant, active }: { item: NavItem; variant: Variant; active?: boolean }) {
  const s = SIZES[variant];
  const Icon = item.icon;
  const link = (
    <a href={item.href} aria-current={active ? "page" : undefined} className={cn(pillBase, s.pill, active && "bg-card hover:bg-card")}>
      <span>{item.label}</span>
      {item.fullSize ? (
        <Icon className={cn("shrink-0 text-primary transition-transform duration-200 group-hover/pill:scale-110", s.iconBox)} />
      ) : (
        <span className={cn("flex shrink-0 items-center justify-center", s.iconBox)}>
          <Icon className={cn("text-primary transition-transform duration-200 group-hover/pill:scale-110", s.icon)} />
        </span>
      )}
    </a>
  );
  // In the drawer a link to another page of the site also closes the drawer.
  return variant === "drawer" ? <SheetClose asChild>{link}</SheetClose> : link;
}

/** Greeting, navigation and logout. Shared by the desktop rail and the mobile drawer. */
function SidebarBody({ user, activeHref, onLogout, variant }: AppSidebarProps & { variant: Variant }) {
  const s = SIZES[variant];
  return (
    <>
      <div className={cn("flex flex-col items-center text-center", s.profile)}>
        <PointsBadge points={user.points} className={s.badge} snailClassName={s.badgeSnail} />
        <p className={cn("font-bold", s.name)}>היי {user.name}</p>
        <p className={s.greeting}>איזה כיף שאתה כאן! 👋</p>
      </div>

      {variant === "rail" && <div className="grow-[89]" />}
      <nav aria-label="ניווט ראשי" className={cn("flex flex-col", s.nav)}>
        {NAV_ITEMS.map((item) => (
          <NavPill key={item.href} item={item} variant={variant} active={item.href === activeHref} />
        ))}
      </nav>

      <div className={cn("shrink-0", s.spacer)} />

      <div className={cn("flex flex-col items-center", s.footer)}>
        <div className={cn("rounded-full bg-sidebar-border", s.divider)} />
        <button type="button" onClick={onLogout} className={cn(pillBase, s.pill, s.logout)}>
          <span>יציאה</span>
          <LogoutIcon className={cn("shrink-0 text-primary transition-transform duration-200 group-hover/pill:scale-110", s.icon)} />
        </button>
      </div>
    </>
  );
}

/**
 * Soft background blob that sweeps down the lower part of the rail (Figma "Vector").
 * As in Figma, its edge meets the rail's left side exactly where the top banner ends:
 * the path point (1378.83, 154.52) is pinned to (rail left, --banner-h).
 */
function SidebarShape() {
  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
    <svg
      aria-hidden="true"
      viewBox="0 0 1783 1361"
      className="absolute left-[calc(var(--rail)*-5.18357)] top-[calc(var(--banner-h)-var(--rail)*0.58090)] h-[calc(var(--rail)*5.11654)] w-[calc(var(--rail)*6.70301)] max-w-none fill-sidebar-shape/[0.13]"
    >
      <path d="M1755.18 799.741C1755.18 910.525 1804.03 1259.9 1771.98 1360.07H54.205C24.2536 1360.07 2.39149e-05 1335.82 2.39149e-05 1305.87V349.281C190.943 134.98 469.078 2.77212e-05 778.735 2.77212e-05C1025.9 2.77212e-05 1214.04 61.8602 1378.83 154.523C1597.92 277.725 1755.18 471.174 1755.18 799.741Z" />
    </svg>
    </div>
  );
}

/** Desktop: rail on the right. Tablet: top bar with a drawer. Phones: a tab bar at the bottom (see PhoneTabBar). */
export function AppSidebar({ user, activeHref, onLogout, showTabs = true }: AppSidebarProps & { showTabs?: boolean }) {
  return (
    <>
      {showTabs && <PhoneTabBar activeHref={activeHref} />}
      <aside className="sticky top-0 hidden h-[100vh] w-[var(--rail)] shrink-0 flex-col items-center overflow-hidden bg-sidebar text-sidebar-foreground [--rail:max(13.854vw,24.63vh)] lg:flex">
        <SidebarShape />
        <div className="relative flex h-full flex-col items-center">
          <div className="grow-[50]" />
          <a href="/" aria-label="כותב החוק - דף הבית" className="shrink-0">
            <KotevLogo className="h-auto w-[calc(var(--rail)*0.37970)]" />
          </a>
          <div className="grow-[75]" />
          <SidebarBody user={user} activeHref={activeHref} onLogout={onLogout} variant="rail" />
          <div className="grow-[50]" />
        </div>
      </aside>

      <header className="sticky top-0 z-40 hidden h-24 items-center justify-between bg-sidebar px-8 text-sidebar-foreground md:flex lg:hidden">
        {/* The logo mark on the right; the points and, at the far left, the menu button */}
        <a href="/" aria-label="כותב החוק - דף הבית">
          <LogoMark className="h-[38px] w-auto md:h-[46px]" />
        </a>
        <div className="flex items-center gap-3 md:gap-4">
          <PointsBadge
            points={user.points}
            className="h-10 min-w-[76px] gap-1 p-2 text-[18px] md:h-[49px] md:min-w-[90px] md:text-[20px]"
            snailClassName="w-[34px] md:w-[42px]"
          />
          <Sheet>
            <SheetTrigger
              className="flex size-10 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring md:size-12"
              aria-label="פתיחת תפריט"
            >
              <MenuIcon className="size-8 md:size-9" />
            </SheetTrigger>
            <SheetContent
              side="right"
              className="flex w-[300px] flex-col items-center overflow-y-auto border-none bg-sidebar px-0 py-10 text-sidebar-foreground md:w-[340px]"
            >
              <SheetTitle className="sr-only">תפריט</SheetTitle>
              <SidebarBody user={user} activeHref={activeHref} onLogout={onLogout} variant="drawer" />
            </SheetContent>
          </Sheet>
        </div>
      </header>
    </>
  );
}

/** The four main pages, in the phone tab bar. */
const TAB_ITEMS: NavItem[] = [
  { label: "בית", href: "./", icon: HomeIcon },
  { label: "שיעורים", href: "#lessons", icon: LessonsIcon },
  { label: "פורום", href: "#forum", icon: ForumIcon, fullSize: true },
  { label: "קבצים", href: "#printables", icon: PrintIcon },
];

/** Phones: the main pages in a bar fixed to the bottom of the screen, in the rail's colors (hidden inside a lesson). */
function PhoneTabBar({ activeHref }: { activeHref?: string }) {
  return (
    <nav
      aria-label="ניווט ראשי"
      className="fixed inset-x-0 bottom-0 z-40 flex justify-around rounded-t-[28px] bg-sidebar px-3 pb-[calc(10px+env(safe-area-inset-bottom))] pt-2.5 text-sidebar-foreground shadow-[0_-6px_24px_rgba(40,107,133,0.14)] md:hidden"
    >
      {TAB_ITEMS.map((item) => {
        const Icon = item.icon;
        const active = item.href === activeHref;
        return (
          <a
            key={item.href}
            href={item.href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group/tab flex min-w-[64px] flex-col items-center gap-1 rounded-2xl text-[15px] leading-none transition-opacity [-webkit-tap-highlight-color:transparent] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            )}
          >
            <span
              className={cn(
                "flex h-9 w-14 items-center justify-center rounded-full transition-transform duration-200 group-active/tab:scale-90",
                // A soft background under the icon of the open page.
                active && "bg-card/50",
              )}
            >
              <Icon className={cn("text-primary", item.fullSize ? "size-9" : "size-6")} />
            </span>
            <span>{item.label}</span>
          </a>
        );
      })}
    </nav>
  );
}

/** Three lines of different lengths, aligned to the left (the menu button on mobile, at the far left of the header). */
function MenuIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true" className={className}>
      <path
        d="M16 6.75H3C2.586 6.75 2.25 6.414 2.25 6C2.25 5.586 2.586 5.25 3 5.25H16C16.414 5.25 16.75 5.586 16.75 6C16.75 6.414 16.414 6.75 16 6.75ZM21.75 12C21.75 11.586 21.414 11.25 21 11.25H3C2.586 11.25 2.25 11.586 2.25 12C2.25 12.414 2.586 12.75 3 12.75H21C21.414 12.75 21.75 12.414 21.75 12ZM12.75 18C12.75 17.586 12.414 17.25 12 17.25H3C2.586 17.25 2.25 17.586 2.25 18C2.25 18.414 2.586 18.75 3 18.75H12C12.414 18.75 12.75 18.414 12.75 18Z"
        fill="#286B85"
      />
    </svg>
  );
}

/** The logo's mark without its name: four bars with a coral and a yellow dot (the mobile header). */
function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 101 69" fill="none" aria-hidden="true" className={className}>
      <path d="M12.5311 25.6221H1.47424C0.660041 25.6221 0 26.1856 0 26.8807V67.158C0 67.8531 0.660041 68.4167 1.47424 68.4167H12.5311C13.3453 68.4167 14.0053 67.8531 14.0053 67.158V26.8807C14.0053 26.1856 13.3453 25.6221 12.5311 25.6221Z" fill="#286B85" />
      <path d="M41.619 25.6221H30.5621C29.7479 25.6221 29.0879 26.1856 29.0879 26.8807V67.158C29.0879 67.8531 29.7479 68.4167 30.5621 68.4167H41.619C42.4332 68.4167 43.0932 67.8531 43.0932 67.158V26.8807C43.0932 26.1856 42.4332 25.6221 41.619 25.6221Z" fill="#286B85" />
      <path d="M70.4378 25.6221H59.381C58.5668 25.6221 57.9067 26.1856 57.9067 26.8807V67.158C57.9067 67.8531 58.5668 68.4167 59.381 68.4167H70.4378C71.252 68.4167 71.912 67.8531 71.912 67.158V26.8807C71.912 26.1856 71.252 25.6221 70.4378 25.6221Z" fill="#286B85" />
      <path d="M99.5257 25.6221H88.4689C87.6547 25.6221 86.9946 26.1856 86.9946 26.8807V67.158C86.9946 67.8531 87.6547 68.4167 88.4689 68.4167H99.5257C100.34 68.4167 101 67.8531 101 67.158V26.8807C101 26.1856 100.34 25.6221 99.5257 25.6221Z" fill="#286B85" />
      <path d="M37.8752 18.0384C42.7971 18.0384 46.7871 14.0004 46.7871 9.01919C46.7871 4.03803 42.7971 0 37.8752 0C32.9533 0 28.9634 4.03803 28.9634 9.01919C28.9634 14.0004 32.9533 18.0384 37.8752 18.0384Z" fill="#EC6F59" />
      <path d="M63.0476 18.0384C67.9695 18.0384 71.9594 14.0004 71.9594 9.01919C71.9594 4.03803 67.9695 0 63.0476 0C58.1257 0 54.1357 4.03803 54.1357 9.01919C54.1357 14.0004 58.1257 18.0384 63.0476 18.0384Z" fill="#FEE27E" />
    </svg>
  );
}
