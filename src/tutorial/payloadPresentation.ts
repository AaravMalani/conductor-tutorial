import {
  contains,
  frames,
  frontendContent,
  labelBounds,
  overlaps,
  WORLD,
  type Bounds,
} from './layout';
import type { NodeId } from './model';
import { pointOnPath } from './pathGeometry';
import { segmentCrosses } from './routing';

export type PayloadPresentation = Bounds & { text: string };
function pathCrossesBox(points: number[], box: Bounds): boolean {
  for (let i = 2; i < points.length; i += 2)
    if (
      segmentCrosses(
        { x: points[i - 2], y: points[i - 1] },
        { x: points[i], y: points[i + 1] },
        box,
      )
    )
      return true;
  return false;
}
/** Moving labels mask links beneath them; parked labels also avoid unrelated links. */
export function presentPayload(
  points: number[],
  text: string,
  local: number,
  settled: boolean,
  nodes: NodeId[],
  otherPaths: number[][],
): PayloadPresentation | undefined {
  const width = text.length * 7.3 + 16;
  const occupied = [
    ...nodes.filter((id) => frames[id].parent || frames[id].badge).map((id) => frames[id]),
    ...nodes
      .filter((id) => !frames[id].parent && !frames[id].badge)
      .map((id) => labelBounds(frames[id])),
    ...Object.values(frontendContent),
  ];
  const boxAt = (fraction: number): PayloadPresentation => {
    const point = pointOnPath(points, fraction);
    return { x: point.x - width / 2, y: point.y - 10, width, height: 20, text };
  };
  const fits = (box: Bounds) =>
    contains({ x: 0, y: 0, ...WORLD }, box) && !occupied.some((item) => overlaps(box, item));
  if (!settled) {
    const box = boxAt(local);
    return fits(box) ? box : undefined;
  }
  const fractions = Array.from({ length: 99 }, (_, i) => (i + 1) / 100).sort(
    (a, b) => Math.abs(a - 0.5) - Math.abs(b - 0.5),
  );
  for (const fraction of fractions) {
    const box = boxAt(fraction);
    if (fits(box) && !otherPaths.some((path) => pathCrossesBox(path, box))) return box;
  }
}
