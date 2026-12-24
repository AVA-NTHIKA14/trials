"use client";

import { forwardRef, useEffect, useRef } from "react";
import { ACCENT, PLATE_NAMES, PROJECTS, pad2 } from "@/lib/data";
import { drawPlate, waitForPlateFonts } from "@/lib/platePainter";

type Props = {
  project: number; // 1..PROJECTS.length
  plate: number; // 0..2
  className?: string;
  width?: number; // intrinsic paint width (px); defaults to measured CSS width
  paintRatio?: number; // device pixel ratio cap for intrinsic painting
  label?: string;
};

/** A DOM plate painted with the same painter as the WebGL atlas. */
const PlateCanvas = forwardRef<HTMLCanvasElement, Props>(function PlateCanvas(
  { project, plate, className, width, paintRatio, label },
  forwardedRef
) {
  const innerRef = useRef<HTMLCanvasElement | null>(null);
  const setRefs = (node: HTMLCanvasElement | null) => {
    innerRef.current = node;
    if (typeof forwardedRef === "function") forwardedRef(node);
    else if (forwardedRef) forwardedRef.current = node;
  };
  useEffect(() => {
    const canvas = innerRef.current;
    if (!canvas) return;
    let cancelled = false;
    const paint = () => {
      if (cancelled) return;
      const css = width ?? canvas.getBoundingClientRect().width ?? 120;
      if (!css) return;
      const dpr = paintRatio ?? Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(css * dpr);
      canvas.width = w;
      canvas.height = Math.round(w * 1.25);
      const ctx = canvas.getContext("2d");
      if (ctx) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        drawPlate(ctx, PROJECTS[project - 1], plate, 0, 0, canvas.width, ACCENT);
      }
    };
    waitForPlateFonts().then(paint);
    const ro = new ResizeObserver(paint);
    ro.observe(canvas);
    return () => { cancelled = true; ro.disconnect(); };
  }, [project, plate, width, paintRatio]);
  const p = PROJECTS[project - 1];
  return (
    <canvas
      ref={setRefs}
      className={className}
      role="img"
      aria-label={label ?? `${p.title}, plate ${plate + 1}: ${PLATE_NAMES[p.plates[plate] ?? 0]}`}
      data-plate={`${pad2(project)}.${plate + 1}`}
    />
  );
});

export default PlateCanvas;
