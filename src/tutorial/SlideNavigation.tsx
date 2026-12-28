import { ArrowLeft, ArrowRight, Info, Moon, RotateCcw, Sun } from 'lucide-react';
type Props = {
  index: number;
  total: number;
  dark: boolean;
  onPrevious: () => void;
  onNext: () => void;
  onReplay: () => void;
  onInfo: () => void;
  onTheme: () => void;
  infoOpen: boolean;
  infoId: string;
};
/** Slide navigation deliberately stays separate from canvas interaction controls. */
export function SlideNavigation({
  index,
  total,
  dark,
  onPrevious,
  onNext,
  onReplay,
  onInfo,
  onTheme,
  infoOpen,
  infoId,
}: Props) {
  return (
    <nav className="slide-navigation" aria-label="Slide navigation">
      <div className="slide-position">
        <button onClick={onPrevious} disabled={index === 0} aria-label="Previous slide">
          <ArrowLeft size={14} />
          <span>Back</span>
        </button>
        <span className="slide-number" aria-live="polite">
          {index + 1} / {total}
        </span>
        <button onClick={onNext} disabled={index === total - 1} aria-label="Next slide">
          <span>Next</span>
          <ArrowRight size={14} />
        </button>
      </div>
      <div className="slide-tools">
        <button onClick={onReplay} disabled={index === 0} aria-label="Replay slide">
          <RotateCcw size={15} />
        </button>
        <button
          onClick={onTheme}
          aria-label={dark ? 'Switch to light theme' : 'Switch to dark theme'}
        >
          {dark ? <Sun size={15} /> : <Moon size={15} />}
        </button>
        <button
          onClick={onInfo}
          aria-label="Information"
          aria-expanded={infoOpen}
          aria-controls={infoId}
        >
          <Info size={15} />
        </button>
      </div>
    </nav>
  );
}
