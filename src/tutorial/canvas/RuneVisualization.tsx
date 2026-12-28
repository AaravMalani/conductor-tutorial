import { Path } from './konva';
import type { Bounds } from '../layout';
import type { Theme } from '../model';

/** Fixed filled heart, centered by geometry rather than a font's baseline. */
export function RuneVisualization({ bounds, theme }: { bounds: Bounds; theme: Theme }) {
  const size = Math.min(24, bounds.width, bounds.height);
  return (
    <Path
      x={bounds.x + (bounds.width - size) / 2}
      y={bounds.y + (bounds.height - size) / 2}
      scaleX={size / 24}
      scaleY={size / 24}
      data="M12 24 C10 21 0 14 0 7 C0 3 3 0 6 0 C9 0 11 2 12 5 C13 2 15 0 18 0 C21 0 24 3 24 7 C24 14 14 21 12 24 Z"
      fill={theme.background === '#000000' ? '#ffffff' : '#000000'}
    />
  );
}
