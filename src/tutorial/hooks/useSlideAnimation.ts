import { useEffect, useState } from 'react';

/** Runs one finite animation per identity. A changed identity replays from the start. */
export function useSlideAnimation(identity: string, duration: number, reducedMotion: boolean) {
  const [frame, setFrame] = useState({ identity, progress: reducedMotion || !duration ? 1 : 0 });
  const progress =
    frame.identity === identity ? frame.progress : reducedMotion || !duration ? 1 : 0;
  useEffect(() => {
    if (reducedMotion || !duration) {
      setFrame({ identity, progress: 1 });
      return;
    }
    let request = 0;
    let started: number | undefined;
    const tick = (now: number) => {
      started ??= now;
      const next = Math.min(1, (now - started) / duration);
      setFrame({ identity, progress: next });
      if (next < 1) request = requestAnimationFrame(tick);
    };
    request = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(request);
  }, [identity, duration, reducedMotion]);
  return progress;
}
