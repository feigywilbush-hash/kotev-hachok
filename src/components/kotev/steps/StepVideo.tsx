import { forwardRef, useEffect, useState, type VideoHTMLAttributes } from "react";
import { Maximize2, Minimize2 } from "lucide-react";
import { cn } from "@/lib/utils";

const isPhone = () =>
  window.matchMedia("(pointer: coarse)").matches && Math.min(window.innerWidth, window.innerHeight) < 600;

/**
 * A lesson video with the browser's controls. On phones the browser's own fullscreen is swapped for
 * ours: the video covers the window on a light background (no "to exit full screen…" note from the
 * browser), turned a quarter while the phone is held upright so it opens landscape.
 */
export const StepVideo = forwardRef<HTMLVideoElement, VideoHTMLAttributes<HTMLVideoElement>>(function StepVideo(
  { className, ...props },
  ref,
) {
  const [phone, setPhone] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [portrait, setPortrait] = useState(false);

  useEffect(() => setPhone(isPhone()), []);

  useEffect(() => {
    if (!expanded) return;
    const root = document.documentElement;
    // Animations leave a transform on the stage, which would trap the fixed overlay inside it.
    root.dataset.videoExpanded = "";
    const overflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const check = () => setPortrait(window.innerHeight > window.innerWidth);
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setExpanded(false);
    check();
    window.addEventListener("resize", check);
    window.addEventListener("keydown", onKey);
    return () => {
      delete root.dataset.videoExpanded;
      document.body.style.overflow = overflow;
      window.removeEventListener("resize", check);
      window.removeEventListener("keydown", onKey);
    };
  }, [expanded]);

  return (
    <div
      className={cn(
        "absolute inset-0",
        expanded && "!fixed z-[60] bg-surface",
        expanded && portrait && "!bottom-auto !left-1/2 !right-auto !top-1/2 h-[100vw] w-[100dvh] -translate-x-1/2 -translate-y-1/2 rotate-90",
      )}
    >
      <video
        ref={ref}
        controls
        // No download in the player's menu; on phones no browser fullscreen either (ours is below).
        controlsList={phone ? "nodownload nofullscreen" : "nodownload"}
        disablePictureInPicture={phone || undefined}
        onContextMenu={(e) => e.preventDefault()}
        playsInline
        preload="metadata"
        {...props}
        className={cn("size-full bg-foreground object-contain max-md:bg-surface", className)}
      />
      {phone && (
        <button
          type="button"
          onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? "יציאה ממסך מלא" : "הרחבה למסך מלא"}
          aria-pressed={expanded}
          className="absolute right-2 top-2 z-10 flex size-9 items-center justify-center rounded-full bg-card/85 text-primary shadow-sm active:scale-95"
        >
          {expanded ? <Minimize2 aria-hidden="true" className="size-5" /> : <Maximize2 aria-hidden="true" className="size-5" />}
        </button>
      )}
    </div>
  );
});
