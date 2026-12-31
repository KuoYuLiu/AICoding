"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type KeyboardEvent, type PointerEvent } from "react";
import type { CompanionAction } from "@/lib/companion/celebrate";
import { companionImage, type CompanionStage, type SpeciesId } from "@/lib/companion/species";
import type { CompanionScene } from "./scene";

const REDUCED = "(prefers-reduced-motion: reduce)";

function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (onChange) => {
      const media = window.matchMedia(REDUCED);
      media.addEventListener("change", onChange);
      return () => media.removeEventListener("change", onChange);
    },
    () => window.matchMedia(REDUCED).matches,
    () => true,
  );
}

interface CompanionViewProps {
  species: SpeciesId;
  stage: CompanionStage;
  /** What the picture shows, for screen readers. */
  label: string;
  action?: CompanionAction;
  /** Change it to play the same action again. */
  actionKey?: number;
  /** Turns by dragging or with the arrow keys. */
  rotatable?: boolean;
  /** Only the still picture (the student's choice). */
  still?: boolean;
  className?: string;
}

/**
 * A companion. The still picture shows at once; the 3D code is fetched afterwards and takes its place.
 * It stays the picture when the student prefers less motion or the browser has no WebGL, and it stops
 * drawing while it is off the screen.
 */
export function CompanionView({ species, stage, label, action = "idle", actionKey = 0, rotatable = false, still = false, className = "" }: CompanionViewProps) {
  const reduced = useReducedMotion();
  const live = !still && !reduced;
  const [ready, setReady] = useState(false);
  const canvas = useRef<HTMLCanvasElement>(null);
  const scene = useRef<CompanionScene | null>(null);
  const current = useRef(action);

  useEffect(() => {
    const element = canvas.current;
    if (!live || !element) return;
    let cancelled = false;
    let visible = false;
    let created: CompanionScene | null = null;
    const update = () => {
      if (visible && !document.hidden) created?.start();
      else created?.stop();
    };
    const observer = new IntersectionObserver((entries) => {
      visible = entries.at(-1)?.isIntersecting ?? false;
      update();
    });
    void import("./scene")
      .then(({ createCompanionScene }) => {
        if (cancelled) return;
        created = createCompanionScene(element, { species, stage, onFirstFrame: () => setReady(true) });
        scene.current = created;
        created.play(current.current);
        observer.observe(element);
        document.addEventListener("visibilitychange", update);
      })
      // No WebGL, or the code could not be fetched: the picture stays.
      .catch(() => undefined);
    return () => {
      cancelled = true;
      observer.disconnect();
      document.removeEventListener("visibilitychange", update);
      created?.dispose();
      scene.current = null;
      setReady(false);
    };
  }, [live, species, stage]);

  useEffect(() => {
    current.current = action;
    scene.current?.play(action);
  }, [action, actionKey]);

  const drag = useRef<number | null>(null);
  const turnable = rotatable && live;
  const handlers = turnable
    ? {
        onPointerDown: (event: PointerEvent<HTMLDivElement>) => {
          drag.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        },
        onPointerMove: (event: PointerEvent<HTMLDivElement>) => {
          if (drag.current === null) return;
          scene.current?.turn((event.clientX - drag.current) * 0.012);
          drag.current = event.clientX;
        },
        onPointerUp: () => (drag.current = null),
        onPointerCancel: () => (drag.current = null),
        onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => {
          if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
          event.preventDefault();
          scene.current?.turn(event.key === "ArrowLeft" ? -0.3 : 0.3);
        },
      }
    : {};

  return (
    <div
      role="img"
      aria-label={turnable ? `${label}（可拖曳或用左右方向鍵旋轉）` : label}
      tabIndex={turnable ? 0 : undefined}
      data-testid="companion-view"
      data-species={species}
      data-stage={stage}
      data-action={action}
      data-mode={ready ? "3d" : "image"}
      className={`relative select-none rounded-lg ${turnable ? "cursor-grab touch-pan-y active:cursor-grabbing" : ""} ${className}`}
      {...handlers}
    >
      {/* eslint-disable-next-line @next/next/no-img-element -- small local pictures, already sized */}
      <img src={companionImage(species, stage)} alt="" draggable={false} className={`absolute inset-0 size-full object-contain ${ready ? "invisible" : ""}`} />
      {/* A canvas that lost WebGL cannot be used again, so each model gets its own. */}
      {live && <canvas key={`${species}-${stage}`} ref={canvas} aria-hidden className={`absolute inset-0 size-full ${ready ? "" : "opacity-0"}`} />}
    </div>
  );
}
