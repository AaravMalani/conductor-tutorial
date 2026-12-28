import type { NodeId } from './model';

/** Worker boundary appears first, followed by its bridge and locally constructed evaluator. */
export function workerOpacity(id: NodeId, progress?: number): number {
  if (progress === undefined) return 1;
  const delay = id === 'evaluator' ? 0.5 : id === 'runnerBridge' ? 0.25 : 0;
  return Math.max(0, Math.min(1, (progress - delay) * (id === 'evaluator' ? 8 : 4)));
}
