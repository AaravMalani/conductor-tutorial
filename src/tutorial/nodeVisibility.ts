import type { NodeId } from './model';
import type { RoutedFlow } from './flowPresentation';
import { animationFrame } from './playback';

/** A node revealed by this sequence appears when its first arrival arrow reaches its destination. */
export function visibleNodes(nodes: NodeId[], routed: RoutedFlow[], progress: number): NodeId[] {
  const { index, local } = animationFrame(routed, progress);
  const arrivals = new Map<NodeId, number>();
  for (const [phase, { flow }] of routed.entries())
    for (const node of flow.arrivals ?? []) if (!arrivals.has(node)) arrivals.set(node, phase);
  return nodes.filter((node) => {
    const arrival = arrivals.get(node);
    return arrival === undefined || index > arrival || (index === arrival && local === 1);
  });
}
