import {
  contains,
  contentBounds,
  frontendContent,
  labelBounds,
  overlaps,
  WORLD,
  visualizationContent,
  runeContent,
  type Frame,
} from './layout';
import type { NodeId } from './model';
/** Validates the layout contract independently of the renderer. Returns actionable violations. */
export function validateFrames(frames: Record<NodeId, Frame>): string[] {
  const errors: string[] = [];
  const world = { x: 0, y: 0, ...WORLD };
  const entries = Object.entries(frames) as [NodeId, Frame][];
  for (const [id, frame] of entries) {
    const label = labelBounds(frame);
    if (!contains(world, frame) || !contains(world, label)) errors.push(`${id}: outside canvas`);
    if (frame.parent && !contains(frames[frame.parent], frame))
      errors.push(`${id}: outside parent ${frame.parent}`);
    if ((frame.parent || frame.badge) && !contains(frame, label))
      errors.push(`${id}: label outside box`);
    if (frame.label.length * 8.4 > label.width) errors.push(`${id}: label does not fit`);
    if (frame.sub) {
      const content = contentBounds(frame);
      if (
        !contains(frame, content) ||
        content.height < 12 ||
        frame.sub.length * 7.2 > content.width
      )
        errors.push(`${id}: content does not fit`);
    }
    for (const [otherId, other] of entries) {
      if (id !== otherId && frame.parent !== otherId && overlaps(label, other))
        errors.push(`${id}: label overlaps ${otherId}`);
    }
    for (const [otherId, other] of entries) {
      if (id < otherId && frame.parent === other.parent && overlaps(frame, other))
        errors.push(`${id} overlaps ${otherId}`);
    }
  }
  for (const [id, content] of Object.entries(frontendContent)) {
    if (!contains(frames.frontend, content)) errors.push(`${id}: outside frontend`);
    for (const [node, frame] of entries.filter(([, value]) => value.parent === 'frontend'))
      if (overlaps(content, frame)) errors.push(`${id} overlaps ${node}`);
  }
  if (!contains(frames.hostPlugin, visualizationContent))
    errors.push('visualization: outside host plugin');
  if (
    overlaps(visualizationContent, labelBounds(frames.hostPlugin)) ||
    overlaps(visualizationContent, contentBounds(frames.hostPlugin))
  )
    errors.push('visualization: overlaps plugin text');
  if (
    !contains(frames.runeTab, runeContent) ||
    overlaps(runeContent, labelBounds(frames.runeTab)) ||
    overlaps(runeContent, contentBounds(frames.runeTab))
  )
    errors.push('rune: invalid display area');
  const contents = Object.entries(frontendContent);
  for (let i = 0; i < contents.length; i++)
    for (let j = i + 1; j < contents.length; j++)
      if (overlaps(contents[i][1], contents[j][1]))
        errors.push(`${contents[i][0]} overlaps ${contents[j][0]}`);
  return errors;
}
