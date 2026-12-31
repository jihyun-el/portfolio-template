"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import { flushSync } from "react-dom";

const TURN_MS = 480;
const ease = (t: number) => t < 0.5 ? 4 * t * t * t : 1 - (2 - 2 * t) ** 3 / 2;
const between = (from: number, to: number, t: number) => from + (to - from) * t;

// The mark at `t`, from the moon (0) to the sun (1): the disc's outline and its rays. The moon is a disc with another
// disc cut out of it; the cutting disc slides off along the diagonal, so the moon fills, and the full disc then draws
// in to the sun's size while the rays come out.
function mark(t: number) {
  const fill = Math.min(1, t / 0.6), shine = Math.max(0, (t - 0.45) / 0.55);
  const x = between(11.15, 12, t), y = between(12.85, 12, t), r = between(9, 4, t), bite = 9;
  const bx = between(18.35, 30, fill), by = between(5.65, -6, fill), d = Math.hypot(bx - x, by - y), n = (v: number) => v.toFixed(2);
  let disc = `M${n(x + r)} ${n(y)}A${n(r)} ${n(r)} 0 1 1 ${n(x - r)} ${n(y)} ${n(r)} ${n(r)} 0 1 1 ${n(x + r)} ${n(y)}Z`;
  if (d < r + bite) {
    const a = (r * r - bite * bite + d * d) / (2 * d), h = Math.sqrt(Math.max(0, r * r - a * a)), ux = (bx - x) / d, uy = (by - y) / d;
    const one = `${n(x + a * ux - h * uy)} ${n(y + a * uy + h * ux)}`, two = `${n(x + a * ux + h * uy)} ${n(y + a * uy - h * ux)}`;
    disc = `M${one}A${bite} ${bite} 0 0 1 ${two} ${n(r)} ${n(r)} 0 ${a > 0 ? 1 : 0} 0 ${one}Z`;
  }
  const rays = shine === 0 ? "" : Array.from({ length: 8 }, (_, i) => {
    const angle = i * Math.PI / 4, from = 7.6, to = between(7.6, 10, shine);
    return `M${n(12 + Math.cos(angle) * from)} ${n(12 + Math.sin(angle) * from)}L${n(12 + Math.cos(angle) * to)} ${n(12 + Math.sin(angle) * to)}`;
  }).join("");
  return { disc, rays };
}

// Light or dark. The new theme spreads over the page as a circle from the button that was pressed, pictures and all;
// a browser without view transitions, and a reader who asked for less motion, get it at once.
export function ThemeToggle() {
  const [dark, setDark] = useState(false);
  const disc = useRef<SVGPathElement>(null), rays = useRef<SVGPathElement>(null), at = useRef(0), frame = useRef(0);
  const draw = (t: number) => { at.current = t; const next = mark(t); disc.current?.setAttribute("d", next.disc); rays.current?.setAttribute("d", next.rays); };
  // The mark turns from wherever it stands, so a second press on the way goes back smoothly.
  const turn = (to: number, still: boolean) => {
    cancelAnimationFrame(frame.current);
    if (still) { draw(to); return; }
    const from = at.current, begun = performance.now();
    // Read from the clock, not the frame: under a heavy 3D scene a frame is stamped well before it is drawn.
    const step = () => { const t = Math.min(1, (performance.now() - begun) / TURN_MS); draw(between(from, to, ease(t))); if (t < 1) frame.current = requestAnimationFrame(step); };
    frame.current = requestAnimationFrame(step);
  };
  useEffect(() => {
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const apply = () => {
      let saved: string | null = null;
      try { saved = localStorage.getItem("portfolio-theme"); } catch {}
      const next = saved ? saved === "dark" : media.matches;
      document.documentElement.classList.toggle("dark", next);
      setDark(next); draw(next ? 1 : 0);
    };
    apply();
    media.addEventListener("change", apply);
    return () => { media.removeEventListener("change", apply); cancelAnimationFrame(frame.current); };
  }, []);

  const flip = (event: MouseEvent<HTMLButtonElement>) => {
    const next = !dark, root = document.documentElement, still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const set = () => {
      root.classList.toggle("dark", next);
      try { localStorage.setItem("portfolio-theme", next ? "dark" : "light"); } catch {}
      flushSync(() => setDark(next)); turn(next ? 1 : 0, still);
    };
    if (still || !document.startViewTransition) { set(); return; }
    const box = event.currentTarget.getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2;
    const reach = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
    document.startViewTransition(set).ready.then(() => {
      root.animate({ clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${reach}px at ${x}px ${y}px)`] }, { duration: TURN_MS, easing: "cubic-bezier(.45,0,.25,1)", pseudoElement: "::view-transition-new(root)" });
    }).catch(() => {});
  };

  const first = mark(0);
  return <button className="icon-button" type="button" aria-label={dark ? "밝은 화면으로 전환" : "어두운 화면으로 전환"} onClick={flip}>
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path ref={disc} d={first.disc} /><path ref={rays} d={first.rays} />
    </svg>
  </button>;
}
