import { pathLength } from './pathGeometry';
import type { RoutedFlow } from './flowPresentation';

const SPEED = 240; // Logical canvas units per second, independent of viewport zoom.
const DWELL = 200;
export function phaseDuration(points: number[]): number {
  return Math.max(1200, (pathLength(points) / SPEED) * 1000 + DWELL * 2);
}
export function animationDuration(routed: RoutedFlow[]): number {
  return routed.reduce((duration, item) => duration + phaseDuration(item.points), 0);
}
/** Converts normalized elapsed time into a distance-timed phase and its travel fraction. */
export function animationFrame(routed: RoutedFlow[], progress: number) {
  let elapsed = Math.max(0, Math.min(1, progress)) * animationDuration(routed);
  for (const [index, item] of routed.entries()) {
    const duration = phaseDuration(item.points);
    if (elapsed < duration || index === routed.length - 1)
      return { index, local: Math.max(0, Math.min(1, (elapsed - DWELL) / (duration - DWELL * 2))) };
    elapsed -= duration;
  }
  return { index: -1, local: 1 };
}
