"use client";

import { useSyncExternalStore } from "react";

/** How this browser shows the companion on the solving screen: moving, as a picture, or folded away. */
export type CompanionDisplay = "3d" | "image" | "hidden";

const KEY = "companion-display";
const listeners = new Set<() => void>();
let memory: CompanionDisplay | null = null;

function read(): CompanionDisplay {
  if (memory) return memory;
  try {
    const stored = localStorage.getItem(KEY);
    if (stored === "image" || stored === "hidden") return stored;
  } catch {
    // Storage is blocked: the choice lasts for this visit.
  }
  return "3d";
}

export function setCompanionDisplay(next: CompanionDisplay) {
  memory = next;
  try {
    localStorage.setItem(KEY, next);
  } catch {
    // As above.
  }
  for (const listener of listeners) listener();
}

export function useCompanionDisplay(): CompanionDisplay {
  return useSyncExternalStore(
    (onChange) => {
      listeners.add(onChange);
      return () => listeners.delete(onChange);
    },
    read,
    () => "3d",
  );
}

const TURN_KEY = "companion-celebrations";

/** How many first passes this browser has celebrated before this one; counts it. */
export function nextCelebrationTurn(): number {
  try {
    const turn = Number(localStorage.getItem(TURN_KEY)) || 0;
    localStorage.setItem(TURN_KEY, String(turn + 1));
    return turn;
  } catch {
    return Math.floor(Math.random() * 2);
  }
}
