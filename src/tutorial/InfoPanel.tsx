import { X } from 'lucide-react';
import type { Slide } from './model';
import { references } from './references';
type Props = {
  id: string;
  scene: Slide;
  reduced: boolean;
  onReducedChange: (value: boolean) => void;
  onClose: () => void;
  onSelect: (id: string) => void;
  slides: Slide[];
};
export function InfoPanel({
  id,
  scene,
  reduced,
  onReducedChange,
  onClose,
  onSelect,
  slides,
}: Props) {
  return (
    <aside id={id} className="info-panel" aria-label="Tutorial information">
      <div className="info-heading">
        <h2>{scene.title}</h2>
        <button onClick={onClose} aria-label="Close information">
          <X size={16} />
        </button>
      </div>
      <p>{scene.detail}</p>
      <label className="slide-picker">
        Go to slide
        <select value={scene.id} onChange={(event) => onSelect(event.target.value)}>
          {slides.map((slide, index) => (
            <option key={slide.id} value={slide.id}>
              {index + 1}. {slide.title}
            </option>
          ))}
        </select>
      </label>
      <label className="motion-setting">
        <input
          type="checkbox"
          checked={reduced}
          onChange={(event) => onReducedChange(event.target.checked)}
        />{' '}
        Reduced motion
      </label>
      <p>
        Drag to pan; scroll or pinch to zoom. When the canvas is focused, use arrow keys to pan, + /
        − to zoom, and Home to reset. Each slide animates once. Replay repeats it.
      </p>
      <h3>Sources</h3>
      <ul>
        {references.map(([label, url]) => (
          <li key={url}>
            <a href={url}>{label}</a>
          </li>
        ))}
      </ul>
      <p className="info-disclaimer">
        Independent conceptual guide. No Python or remote plugins execute here. Source snapshots may
        differ from live deployments.
      </p>
    </aside>
  );
}
