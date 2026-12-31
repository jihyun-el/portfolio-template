"use client";

import { useSyncExternalStore } from "react";

export const PHONE = "(max-width:680px)";
const subscribe = (change: () => void) => {
  const media = window.matchMedia(PHONE);
  media.addEventListener("change", change);
  return () => media.removeEventListener("change", change);
};
export const usePhone = () => useSyncExternalStore(subscribe, () => window.matchMedia(PHONE).matches, () => false);
