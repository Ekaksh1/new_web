import { createContext, useContext } from "react";

export type ScrollState = { progress: { current: number } };
export const ScrollCtx = createContext<ScrollState>({ progress: { current: 0 } });
export const useScrollProgress = () => useContext(ScrollCtx);

// Easing
export const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);
export const smoothstep = (a: number, b: number, t: number) => {
  const x = Math.max(0, Math.min(1, (t - a) / (b - a)));
  return x * x * (3 - 2 * x);
};
// Map progress (0-1) to a per-scene local progress
export const sceneRange = (p: number, start: number, end: number) =>
  Math.max(0, Math.min(1, (p - start) / (end - start)));
