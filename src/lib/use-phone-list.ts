"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import { listAtArrival } from "../../scripts/phone-list.mjs";
import { PHONE } from "./use-phone";

// How long the list stays down on arrival, how long it takes to fold (the same as in globals.css), and the nod after it.
const HOLD_MS = 1600, FOLD_MS = 620, NOD_MS = 900;

// A phone's project list: a panel that comes down over the screen from the line under the name. Scrolling never opens it.
// Pressing the line opens and folds it; so does choosing from it, pressing or scrolling anything else, Escape and Back.
export function usePhoneList(root: RefObject<HTMLDivElement | null>) {
  const [open, setOpen] = useState(true);
  const [stage, setStage] = useState<"still" | "live" | "intro" | "nod">("still");
  const timers = useRef<number[]>([]);
  const stop = useCallback(() => { timers.current.forEach((id) => window.clearTimeout(id)); timers.current = []; }, []);
  const set = useCallback((to: boolean) => { stop(); setStage("live"); setOpen(to); }, [stop]);
  useEffect(() => {
    const el = root.current, phone = window.matchMedia(PHONE);
    if (!el) return;
    let key = "";
    try { key = decodeURIComponent(window.location.hash.slice(1)); } catch {}
    const later = (ms: number, run: () => void) => timers.current.push(window.setTimeout(run, ms));
    if (listAtArrival({ phone: phone.matches, calm: window.matchMedia("(prefers-reduced-motion: reduce)").matches, key }) === "fold") setOpen(false);
    else later(HOLD_MS, () => {
      setStage("intro"); setOpen(false);
      later(FOLD_MS, () => { setStage("nod"); later(NOD_MS, () => setStage("live")); });
    });
    const away = (event: Event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (!phone.matches || target?.closest(".browser-peek")) return;
      // A press inside the list during the arrival keeps it down, so what was aimed at does not move away.
      if (target?.closest(".browser-list")) stop(); else set(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key !== "Escape" || !phone.matches) return;
      const inside = document.activeElement?.closest(".browser-list");
      set(false);
      if (inside) el.querySelector<HTMLElement>(".browser-peek")?.focus({ preventScroll: true });
    };
    const fold = () => set(false);
    el.addEventListener("pointerdown", away, { capture: true });
    el.addEventListener("wheel", away, { capture: true, passive: true });
    document.addEventListener("keydown", onKey);
    window.addEventListener("popstate", fold);
    phone.addEventListener("change", fold);
    return () => {
      stop();
      el.removeEventListener("pointerdown", away, { capture: true });
      el.removeEventListener("wheel", away, { capture: true });
      document.removeEventListener("keydown", onKey);
      window.removeEventListener("popstate", fold);
      phone.removeEventListener("change", fold);
    };
  }, [root, set, stop]);
  return { open, stage, set };
}
