import { useEffect, useRef, useState } from "react";
import { experience, ui } from "../../data/portfolio.ts";
import { wants3D, watchCapability } from "../../lib/capability.ts";
import {
  activeCheckpoint,
  scrollForCheckpoint,
  trackProgress,
} from "../../lib/road.ts";
import { useHydrated } from "../../lib/useHydrated.ts";
import { useUI } from "../../store/useUI.ts";
import LazyCanvas from "../canvas/shared/LazyCanvas.tsx";
import CaseFileCard from "./CaseFileCard.tsx";
import SectionShell from "./SectionShell.tsx";

const roadScene = () => import("../canvas/Batmobile/RoadCanvas.tsx");

// Pins sit on each card's inner edge, so on the two-column board every string runs through the centre gap and never
// crosses a card. Below md the cards stack and the pins (and string) run down a left gutter, like a timeline.
const pinPlace = (i: number) =>
  `-left-[1.375rem] top-8 -translate-x-1/2 ${i % 2 ? "md:left-0" : "md:left-auto md:right-0 md:translate-x-1/2"}`;

// The evidence board (2.5, Option B): the phone, reduced-motion and no-WebGL view. Cards stay in DOM order, newest
// first; the red string is drawn in an SVG behind them from the pins' measured centres, redrawn on any resize.
function EvidenceBoard() {
  const board = useRef<HTMLOListElement>(null);
  const [string, setString] = useState("");

  useEffect(() => {
    const el = board.current;
    if (!el) return;
    const draw = () => {
      const box = el.getBoundingClientRect();
      const pins = [...el.querySelectorAll("[data-pin]")].map((p) => {
        const r = p.getBoundingClientRect();
        return [
          r.left + r.width / 2 - box.left,
          r.top + r.height / 2 - box.top,
        ];
      });
      // Each span sags a little under its own weight: a quadratic curve dipped by 8% of its length.
      setString(
        pins
          .slice(1)
          .map(([x, y], i) => {
            const [px, py] = pins[i];
            const sag = Math.hypot(x - px, y - py) * 0.08;
            return `M${px} ${py}Q${(px + x) / 2} ${(py + y) / 2 + sag} ${x} ${y}`;
          })
          .join(""),
      );
    };
    const ro = new ResizeObserver(draw);
    ro.observe(el);
    for (const li of el.children) ro.observe(li);
    return () => ro.disconnect();
  }, []);

  return (
    <ol
      ref={board}
      className="relative mt-10 grid gap-10 pl-8 md:grid-cols-2 md:gap-x-20 md:gap-y-12 md:pl-0"
    >
      <svg
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 size-full overflow-visible"
      >
        <path
          d={string}
          fill="none"
          className="stroke-evidence"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
      </svg>
      {experience.map((c, i) => (
        <li key={c.id} className={`relative ${i % 2 ? "md:mt-20" : ""}`}>
          <CaseFileCard caseFile={c} />
          <span
            data-pin
            aria-hidden="true"
            className={`absolute z-10 size-4 rounded-full bg-evidence shadow-[inset_-2px_-2px_0_rgb(0_0_0/0.35),0_2px_4px_rgb(0_0_0/0.6)] ${pinPlace(i)}`}
          />
        </li>
      ))}
    </ol>
  );
}

// The road (5.2, 5.3): a track tall enough for ¾ of a screen of scrolling per case file, with the stage pinned below
// the header while you scroll through it. The 3D scene drives the car from the same progress; here it picks the case
// file whose checkpoint the car is at and pops it in over the left of the stage (the car keeps
// to the right-hand lane). Every card stays in the DOM, in
// order, for screen readers: the others are visually hidden, and moving keyboard focus into one scrolls the drive
// to its checkpoint, so it shows.
function RoadDrive() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    const update = () =>
      setActive(
        activeCheckpoint(trackProgress(track.current), experience.length),
      );
    update();
    addEventListener("scroll", update, { passive: true });
    addEventListener("resize", update);
    return () => {
      removeEventListener("scroll", update);
      removeEventListener("resize", update);
    };
  }, []);

  return (
    <div
      ref={track}
      data-road-track
      className="relative mt-10"
      style={{ height: `${(experience.length + 1) * 75 + 100}svh` }}
    >
      <div className="sticky top-[calc(5rem+env(safe-area-inset-top))] h-[calc(100svh-6rem)] overflow-hidden rounded-card border border-line bg-night">
        <LazyCanvas scene={roadScene} className="absolute inset-0" />
        <ol className="absolute inset-y-4 left-4 w-[min(30rem,calc(45%-1rem))]">
          {experience.map((c, i) => (
            <li
              key={c.id}
              className={
                i === active
                  ? "absolute inset-x-0 top-0 max-h-full overflow-y-auto rounded-card motion-safe:animate-[case-in_var(--duration-base)_var(--ease-noir)]"
                  : "sr-only"
              }
              onFocus={() =>
                i !== active &&
                scrollTo({
                  top: scrollForCheckpoint(
                    track.current!,
                    i,
                    experience.length,
                  ),
                })
              }
            >
              <CaseFileCard caseFile={c} />
            </li>
          ))}
        </ol>
      </div>
    </div>
  );
}

// Experience (2.5, 5.3): the road where the device can take it (D15), otherwise the evidence board. The prerender
// and the hydration pass are the board, so that is what search engines, no-JS, phones, reduced motion and no-WebGL get.
export default function CaseFiles() {
  const s = ui.sections.experience;
  useEffect(watchCapability, []);
  const hydrated = useHydrated();
  const capable = useUI(wants3D);
  return (
    <SectionShell id="experience" kicker={s.kicker} title={s.title}>
      {hydrated && capable ? <RoadDrive /> : <EvidenceBoard />}
    </SectionShell>
  );
}
