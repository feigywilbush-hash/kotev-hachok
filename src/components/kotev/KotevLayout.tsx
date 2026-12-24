import type { ReactNode } from "react";

import { cn } from "@/lib/utils";

import { AppSidebar, PointsBadge, type SidebarUser } from "./AppSidebar";
import { ArrowLeftIcon } from "./icons";
import { LessonProgress } from "./LessonProgress";

type KotevLayoutProps = {
  user: SidebarUser;
  /** Lesson steps for the road in the top band. Pages that aren't a lesson pass `banner` instead. */
  steps?: string[];
  currentStep?: number;
  banner?: ReactNode;
  /** The sidebar link of the page being shown. */
  activeHref?: string;
  stepProgress?: number;
  onStepSelect?: (index: number) => void;
  onLogout?: () => void;
  children?: ReactNode;
};

/**
 * App shell for "כותב החוק": right-hand rail, rounded content panel and the lesson road on top.
 * Sizes are px on mobile/tablet and vw on desktop (vw = px / 19.2 from the 1920px Figma frame).
 * --banner-h is the desktop height of the top band (233px in Figma); the rail's background
 * shape lines up with it. Steps size themselves on desktop with --u (set on <main>), not raw vw.
 */
export function KotevLayout({
  user,
  steps,
  currentStep = 0,
  banner,
  activeHref,
  stepProgress,
  onStepSelect,
  onLogout,
  children,
}: KotevLayoutProps) {
  return (
    <div dir="rtl" className="flex min-h-dvh w-full flex-col bg-sidebar font-sans text-foreground lg:flex-row lg:[--banner-h:12.136vw]">
      <AppSidebar user={user} activeHref={activeHref} onLogout={onLogout} showTabs={!steps} />

      {/* Phones have no header: a slim row with the way back to the lessons (inside a lesson) and the points. */}
      <div className="flex h-16 items-center justify-between px-4 md:hidden">
        {steps ? (
          <a href="#lessons" aria-label="חזרה לשיעורים" className="flex size-10 items-center justify-center rounded-full bg-card text-primary">
            <ArrowLeftIcon className="size-5 -scale-x-100" />
          </a>
        ) : (
          <span className="text-[18px] font-bold text-sidebar-foreground">היי {user.name} 👋</span>
        )}
        <PointsBadge points={user.points} className="h-10 min-w-[76px] gap-1 p-2 text-[18px]" snailClassName="w-[34px]" />
      </div>

      <div className="flex min-w-0 flex-1 flex-col overflow-hidden rounded-tr-[32px] bg-background md:rounded-tr-[64px] lg:rounded-tr-[5.938vw]">
        <section
          aria-label={steps ? "התקדמות בשיעור" : undefined}
          className={cn(steps && "max-md:hidden", "rounded-bl-[32px] rounded-tr-[32px] bg-surface px-11 pb-7 pt-5 md:rounded-bl-[64px] md:rounded-tr-[64px] md:px-14 md:pb-9 md:pt-8 lg:rounded-bl-[5.677vw] lg:rounded-tr-[5.885vw] lg:px-[5.385vw] lg:h-[var(--banner-h)] lg:pb-[2.708vw] lg:pt-[3.021vw]")}
        >
          {steps ? (
            <LessonProgress steps={steps} current={currentStep} progress={stepProgress} onStepSelect={onStepSelect} />
          ) : (
            banner
          )}
        </section>

        {/* --u is the desktop size unit of the steps: 1vw, shrunk on short screens so the step (847px tall
            below the banner in Figma, 44.115 units) always fits the height left under the banner.
            The steps' outer side padding stays in vw so it follows the screen width. */}
        <main className={cn("flex-1 lg:flex lg:flex-col lg:justify-center lg:[--u:min(1vw,calc((100dvh-var(--banner-h))/44.115))]", steps ? "max-md:pb-[calc(128px+env(safe-area-inset-bottom))]" : "max-md:pb-[calc(84px+env(safe-area-inset-bottom))]")}>
          {children}
        </main>

        {/* Phones: the road moves out of the top band into a bar fixed to the bottom of the screen. */}
        {steps && (
          <nav
            aria-label="התקדמות בשיעור"
            className="fixed inset-x-0 bottom-0 z-40 rounded-t-[28px] bg-surface px-10 pb-[calc(18px+env(safe-area-inset-bottom))] pt-4 shadow-[0_-6px_24px_rgba(40,107,133,0.14)] md:hidden"
          >
            <LessonProgress steps={steps} current={currentStep} progress={stepProgress} onStepSelect={onStepSelect} compact />
          </nav>
        )}
      </div>
    </div>
  );
}
