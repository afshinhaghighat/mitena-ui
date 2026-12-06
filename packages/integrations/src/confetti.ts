import { prefersReducedMotion, readTheme } from "./theme.ts";

export interface CelebrateOptions {
  /** Burst origin; defaults to the center of `from`, or the middle of the screen. */
  from?: Element;
  particleCount?: number;
  spread?: number;
  /** Override the brand-derived palette. */
  colors?: string[];
}

/**
 * A short confetti burst in the brand colors of the surrounding theme, using
 * canvas-confetti (loaded on demand). Does nothing when the user prefers
 * reduced motion; returns false in that case so you can show a static cue.
 */
export async function celebrate(options: CelebrateOptions = {}): Promise<boolean> {
  if (prefersReducedMotion()) return false;
  const { default: confetti } = await import("canvas-confetti");
  const theme = readTheme(options.from ?? document.documentElement);
  let origin = { x: 0.5, y: 0.6 };
  if (options.from) {
    const r = options.from.getBoundingClientRect();
    origin = { x: (r.left + r.width / 2) / window.innerWidth, y: (r.top + r.height / 2) / window.innerHeight };
  }
  await confetti({
    particleCount: options.particleCount ?? 90,
    spread: options.spread ?? 70,
    startVelocity: 38,
    ticks: 180,
    scalar: 0.9,
    origin,
    colors: options.colors ?? theme.series.slice(0, 4),
    disableForReducedMotion: true,
  });
  return true;
}
