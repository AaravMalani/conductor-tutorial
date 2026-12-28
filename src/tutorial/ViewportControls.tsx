import { Maximize2, Minus, Plus } from 'lucide-react';
type Props = { onZoom: (factor: number) => void; onReset: () => void };
export function ViewportControls({ onZoom, onReset }: Props) {
  return (
    <div className="viewport-controls" aria-label="Canvas view controls">
      <button onClick={() => onZoom(1 / 1.25)} aria-label="Zoom out">
        <Minus size={15} />
      </button>
      <button onClick={() => onZoom(1.25)} aria-label="Zoom in">
        <Plus size={15} />
      </button>
      <button onClick={onReset} aria-label="Reset view">
        <Maximize2 size={14} />
      </button>
    </div>
  );
}
