import type { Point } from './model';
export function pathLength(points: number[]): number {
  let total = 0;
  for (let i = 2; i < points.length; i += 2)
    total += Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
  return total;
}
export function pointOnPath(points: number[], fraction: number): Point {
  let remaining = pathLength(points) * Math.max(0, Math.min(1, fraction));
  for (let i = 2; i < points.length; i += 2) {
    const length = Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
    if (remaining <= length) {
      const ratio = length ? remaining / length : 0;
      return {
        x: points[i - 2] + (points[i] - points[i - 2]) * ratio,
        y: points[i - 1] + (points[i + 1] - points[i - 1]) * ratio,
      };
    }
    remaining -= length;
  }
  return { x: points.at(-2)!, y: points.at(-1)! };
}
export function trimPath(points: number[], fraction: number): number[] {
  if (fraction >= 1) return points;
  const result = points.slice(0, 2);
  let remaining = pathLength(points) * Math.max(0, fraction);
  for (let i = 2; i < points.length; i += 2) {
    const length = Math.hypot(points[i] - points[i - 2], points[i + 1] - points[i - 1]);
    if (remaining < length) {
      const ratio = length ? remaining / length : 0;
      result.push(
        points[i - 2] + (points[i] - points[i - 2]) * ratio,
        points[i - 1] + (points[i + 1] - points[i - 1]) * ratio,
      );
      return result;
    }
    result.push(points[i], points[i + 1]);
    remaining -= length;
  }
  return result;
}
export const reversePath = (points: number[]): number[] => {
  const result: number[] = [];
  for (let i = points.length - 2; i >= 0; i -= 2) result.push(points[i], points[i + 1]);
  return result;
};

/** Crossings between orthogonal paths; collinear overlaps are a routing error, not a junction. */
export function pathCrossings(first: number[], second: number[]): Point[] {
  const result: Point[] = [];
  for (let i = 2; i < first.length; i += 2)
    for (let j = 2; j < second.length; j += 2) {
      const a = first.slice(i - 2, i + 2),
        b = second.slice(j - 2, j + 2);
      const horizontal = a[1] === a[3] ? a : b;
      const vertical = a[1] === a[3] ? b : a;
      if (horizontal[1] !== horizontal[3] || vertical[0] !== vertical[2]) continue;
      const x = vertical[0],
        y = horizontal[1];
      if (
        x > Math.min(horizontal[0], horizontal[2]) &&
        x < Math.max(horizontal[0], horizontal[2]) &&
        y >= Math.min(vertical[1], vertical[3]) &&
        y <= Math.max(vertical[1], vertical[3])
      )
        result.push({ x, y });
    }
  return result;
}
