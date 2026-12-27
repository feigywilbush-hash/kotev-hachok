import { useEffect, useRef, useState } from "react";

import { burstConfetti } from "@/lib/confetti";
import { cn } from "@/lib/utils";
import { playFail, playSuccess } from "../games/driveSounds";
import { softCard, softShadow } from "./StepParts";

/*
 * The shared-desk question of the personal-space law: two boys share one school desk. The friend's
 * things are already on his half (left); the player drags his own things (notebook, pencil case,
 * pencil, crayons) from the tray beside the picture onto the desk (or taps one, then taps the desk). An item that lands wholly on his half (right)
 * stays there; one that lands in the middle or on the friend's half shakes, flies back to the tray,
 * the middle line flashes on the desk and a hint shows. When all are in place: confetti and success.
 * Desktop: the tray is a column on the right of the picture; mobile: a row under it.
 * Sizes: px on mobile/tablet; on desktop multiples of --u (u = px / 19.2 from the 1920px frame).
 */

export type DeskItem = { id: string; src: string; alt: string; /** Width as a share of the desk picture's width. */ width: number };

export type DeskRound = {
  instruction: string;
  scene: { src: string; alt: string };
  items: DeskItem[];
  /** Shown when an item is put in the middle of the desk / on the friend's half / off the desk. */
  hints: { middle: string; friend: string; off: string };
  praise: string;
};

/*
 * The desk top in the picture, as shares of its width and height: a trapezoid from the back edge
 * (51.9%, 3.6%–97%) to the front edge (85%, 0%–100%), split in the middle at 50.3%.
 */
const DESK = { back: 0.519, front: 0.85, backL: 0.036, backR: 0.97, frontL: 0, frontR: 1, middle: 0.503 };
/** Where the items rest when the question is shown again after it was answered (centre, shares of the picture). */
const RESTING: Record<string, { x: number; y: number }> = {
  notebook: { x: 0.86, y: 0.66 },
  "pencil-case": { x: 0.63, y: 0.59 },
  crayons: { x: 0.64, y: 0.745 },
  pencil: { x: 0.8, y: 0.795 },
};

type Placed = Record<string, { x: number; y: number }>;
type Drag = { id: string; x0: number; y0: number; dx: number; dy: number; moved: boolean };

type DeskShareGameProps = {
  round: DeskRound;
  solved: boolean;
  onHint: (hint: string | null) => void;
  onSolve: () => void;
};

export function DeskShareGame({ round, solved, onHint, onSolve }: DeskShareGameProps) {
  const [placed, setPlaced] = useState<Placed>(() => (solved ? restingAll(round.items) : {}));
  const [drag, setDrag] = useState<Drag | null>(null);
  const dragRef = useRef<Drag | null>(null);
  // An item flying back to the tray after a wrong drop, from the offset where it was dropped.
  const [returning, setReturning] = useState<{ id: string; dx: number; dy: number; home: boolean } | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const [showLine, setShowLine] = useState(false);
  const [shaking, setShaking] = useState<string | null>(null);
  const sceneRef = useRef<HTMLDivElement>(null);
  const trayRefs = useRef<Record<string, HTMLButtonElement | null>>({});

  // Coming back to an answered question shows it answered (the initial state); "play again" empties the desk.
  useEffect(() => {
    if (!solved) setPlaced({});
  }, [solved]);

  useEffect(() => {
    if (!showLine) return;
    const t = window.setTimeout(() => setShowLine(false), 1800);
    return () => window.clearTimeout(t);
  }, [showLine]);

  useEffect(() => {
    if (!shaking) return;
    const t = window.setTimeout(() => setShaking(null), 450);
    return () => window.clearTimeout(t);
  }, [shaking]);

  // The flight back: one frame at the drop offset, then a transition to the tray.
  useEffect(() => {
    if (!returning || returning.home) return;
    const r = window.requestAnimationFrame(() =>
      window.requestAnimationFrame(() => setReturning((s) => (s ? { ...s, home: true } : s))),
    );
    return () => window.cancelAnimationFrame(r);
  }, [returning]);
  useEffect(() => {
    if (!returning?.home) return;
    const t = window.setTimeout(() => setReturning(null), 480);
    return () => window.clearTimeout(t);
  }, [returning]);

  /** Puts an item with its centre at (cx, cy) on the screen: it stays on the player's half, else flies back. */
  const drop = (id: string, cx: number, cy: number, offset: { dx: number; dy: number }) => {
    const scene = sceneRef.current?.getBoundingClientRect();
    const item = round.items.find((i) => i.id === id);
    if (!scene || !item) return;
    const x = (cx - scene.left) / scene.width;
    const y = (cy - scene.top) / scene.height;
    const t = (y - DESK.back) / (DESK.front - DESK.back);
    const onDesk = t >= -0.05 && t <= 1.05 && x >= lerp(DESK.backL, DESK.frontL, t) && x <= lerp(DESK.backR, DESK.frontR, t);
    const half = item.width / 2;
    if (onDesk && x - half >= DESK.middle) {
      // Keep the whole item on the desk top, inside the player's half.
      const tt = Math.min(1, Math.max(0, t));
      const right = lerp(DESK.backR, DESK.frontR, tt) - half;
      const next = { ...placed, [id]: { x: Math.min(x, right), y } };
      setPlaced(next);
      setSelected(null);
      onHint(null);
      if (round.items.every((i) => next[i.id])) {
        playSuccess();
        burstConfetti({ x: scene.left + scene.width * 0.72, y: scene.top + scene.height * 0.62 });
        onSolve();
      }
      return;
    }
    playFail();
    setSelected(null);
    setShaking(id);
    setReturning({ id, dx: offset.dx, dy: offset.dy, home: false });
    if (onDesk) {
      setShowLine(true);
      onHint(x >= DESK.middle ? round.hints.middle : round.hints.friend);
    } else {
      onHint(round.hints.off);
    }
  };

  const actions = useRef({ drop });
  actions.current = { drop };

  // Dragging: follow the pointer anywhere on the page, drop on release; a tap selects the item instead.
  const dragging = drag !== null;
  useEffect(() => {
    if (!dragging) return;
    const move = (e: PointerEvent) => {
      const d = dragRef.current;
      if (!d) return;
      const dx = e.clientX - d.x0;
      const dy = e.clientY - d.y0;
      const next = { ...d, dx, dy, moved: d.moved || Math.hypot(dx, dy) > 6 };
      dragRef.current = next;
      setDrag(next);
    };
    const up = () => {
      const d = dragRef.current;
      dragRef.current = null;
      setDrag(null);
      if (!d) return;
      if (!d.moved) {
        setSelected((s) => (s === d.id ? null : d.id));
        return;
      }
      const r = trayRefs.current[d.id]?.getBoundingClientRect();
      if (!r) return;
      actions.current.drop(d.id, r.left + r.width / 2, r.top + r.height / 2, { dx: d.dx, dy: d.dy });
    };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);
    return () => {
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dragging]);

  const startDrag = (id: string, e: React.PointerEvent) => {
    if (solved || placed[id]) return;
    e.preventDefault();
    const d = { id, x0: e.clientX, y0: e.clientY, dx: 0, dy: 0, moved: false };
    dragRef.current = d;
    setDrag(d);
  };

  // With an item selected, a tap on the picture puts it there (centred on the tap).
  const tapScene = (e: React.MouseEvent) => {
    if (!selected || solved) return;
    const r = trayRefs.current[selected]?.getBoundingClientRect();
    const offset = r ? { dx: e.clientX - (r.left + r.width / 2), dy: e.clientY - (r.top + r.height / 2) } : { dx: 0, dy: 0 };
    drop(selected, e.clientX, e.clientY, offset);
  };

  const lineTop = `${DESK.back * 100}%`;
  const lineHeight = `${(DESK.front - DESK.back) * 100}%`;

  return (
    <div className="flex flex-col gap-4 md:gap-6 lg:flex-row lg:items-stretch lg:gap-[calc(var(--u)*1.2)]">
      {/* The desk picture, with the items the player put on it */}
      <div
        ref={sceneRef}
        onClick={tapScene}
        className={cn(
          "relative order-1 aspect-[1504/1296] w-full overflow-hidden rounded-[28px] motion-safe:animate-fade-in-scale md:rounded-[40px] lg:order-2 lg:h-[calc(var(--u)*36)] lg:w-auto lg:rounded-[calc(var(--u)*2.7)]",
          selected && "cursor-pointer ring-4 ring-primary/40",
        )}
      >
        <img src={round.scene.src} alt={round.scene.alt} draggable={false} className="absolute inset-0 size-full select-none object-cover" />
        {/* The middle of the desk, flashed after a drop in the middle or on the friend's half */}
        <span
          aria-hidden="true"
          style={{ top: lineTop, height: lineHeight, left: `${DESK.middle * 100}%` }}
          className={cn(
            "pointer-events-none absolute w-0 -translate-x-1/2 border-l-[3px] border-dashed border-alert transition-opacity duration-300 md:border-l-4 lg:border-l-[calc(var(--u)*0.21)]",
            showLine ? "opacity-100" : "opacity-0",
          )}
        />
        {round.items.map((item) => {
          const p = placed[item.id];
          if (!p) return null;
          return (
            <img
              key={item.id}
              src={item.src}
              alt={item.alt}
              draggable={false}
              style={{ left: `${p.x * 100}%`, top: `${p.y * 100}%`, width: `${item.width * 100}%` }}
              className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 select-none drop-shadow-[0_6px_6px_rgba(80,40,10,0.35)] motion-safe:animate-fade-in-scale"
            />
          );
        })}
      </div>

      {/* The player's things: a row under the picture on mobile, a column on its right on desktop */}
      <div className={cn("order-2 flex flex-col gap-2 rounded-[24px] bg-card p-3 md:rounded-[32px] md:p-4 lg:order-1 lg:w-[calc(var(--u)*9)] lg:gap-[calc(var(--u)*0.6)] lg:rounded-[calc(var(--u)*1.6)] lg:p-[calc(var(--u)*0.8)]", softCard, softShadow)}>
          <p className="text-right text-[15px] font-bold md:text-[17px] lg:text-center lg:text-[calc(var(--u)*0.94)]">הדברים שלי</p>
          <div className="flex flex-1 items-center justify-around gap-2 lg:flex-col lg:justify-between lg:gap-[calc(var(--u)*0.6)]">
            {round.items.map((item) => {
              const isPlaced = !!placed[item.id];
              const d = drag?.id === item.id ? drag : null;
              const back = returning?.id === item.id ? returning : null;
              const dx = d ? d.dx : back && !back.home ? back.dx : 0;
              const dy = d ? d.dy : back && !back.home ? back.dy : 0;
              return (
                <div
                  key={item.id}
                  // The slot keeps the item's size on the desk, scaled to the tray, so the drag looks the same.
                  className="relative flex aspect-square w-[23%] items-center justify-center rounded-2xl border-2 border-dashed border-mist/60 lg:aspect-auto lg:w-full lg:flex-1 lg:rounded-[calc(var(--u)*0.9)]"
                >
                  {!isPlaced && (
                    <button
                      ref={(el) => {
                        trayRefs.current[item.id] = el;
                      }}
                      type="button"
                      aria-label={item.alt}
                      aria-pressed={selected === item.id}
                      onPointerDown={(e) => startDrag(item.id, e)}
                      style={{
                        transform: `translate(${dx}px, ${dy}px)${d?.moved ? " scale(1.06)" : ""}`,
                        transition: d ? "none" : "transform 450ms cubic-bezier(.3,1.4,.5,1)",
                        zIndex: d || back ? 50 : undefined,
                      }}
                      className={cn(
                        "relative touch-none select-none rounded-xl p-1 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-ring",
                        d?.moved ? "cursor-grabbing" : "cursor-grab",
                        selected === item.id && "ring-4 ring-primary/50",
                      )}
                    >
                      <span className={cn("block", shaking === item.id && !back && "motion-safe:animate-shake")}>
                        <img src={item.src} alt="" draggable={false} className={cn("pointer-events-none max-h-[56px] max-w-full w-auto select-none drop-shadow-[0_6px_8px_rgba(80,40,10,0.3)] md:max-h-[84px] lg:max-h-[calc(var(--u)*4.6)]", d?.moved && "drop-shadow-[0_14px_14px_rgba(80,40,10,0.35)]")} />
                      </span>
                    </button>
                  )}
                </div>
              );
            })}
          </div>
      </div>
    </div>
  );
}

function lerp(a: number, b: number, t: number) {
  return a + (b - a) * t;
}

function restingAll(items: DeskItem[]): Placed {
  const p: Placed = {};
  for (const i of items) p[i.id] = RESTING[i.id] ?? { x: 0.75, y: 0.65 };
  return p;
}
