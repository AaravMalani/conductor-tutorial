import { useCallback, useLayoutEffect, useRef, useState } from 'react';
import type { KonvaEventObject } from 'konva/lib/Node';
import type { Point } from '../model';
import { WORLD } from '../geometry';

type View = Point & { scale: number };
const fit = (width: number, height: number): View => {
  const scale = Math.min((width - 24) / WORLD.width, (height - 24) / WORLD.height, 1.2);
  return { scale, x: (width - WORLD.width * scale) / 2, y: (height - WORLD.height * scale) / 2 };
};
const touchCenter = (touches: TouchList, element: HTMLElement): Point => {
  const bounds = element.getBoundingClientRect();
  return {
    x: (touches[0].clientX + touches[1].clientX) / 2 - bounds.left,
    y: (touches[0].clientY + touches[1].clientY) / 2 - bounds.top,
  };
};
const touchDistance = (touches: TouchList) =>
  Math.hypot(touches[0].clientX - touches[1].clientX, touches[0].clientY - touches[1].clientY);

export function useCanvasViewport() {
  const container = useRef<HTMLDivElement>(null);
  const [size, setSize] = useState({ ...WORLD });
  const [view, setView] = useState<View>(() => fit(WORLD.width, WORLD.height));
  const pinch = useRef<{ distance: number; center: Point } | null>(null);
  useLayoutEffect(() => {
    const element = container.current;
    if (!element) return;
    const measure = () => {
      const next = { width: element.clientWidth, height: element.clientHeight };
      setSize(next);
      setView(fit(next.width, next.height));
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    return () => observer.disconnect();
  }, []);
  const reset = useCallback(() => setView(fit(size.width, size.height)), [size]);
  const zoomAt = (factor: number, pointer: Point) =>
    setView((current) => {
      const scale = Math.max(0.2, Math.min(3, current.scale * factor));
      const ratio = scale / current.scale;
      return {
        scale,
        x: pointer.x - (pointer.x - current.x) * ratio,
        y: pointer.y - (pointer.y - current.y) * ratio,
      };
    });
  const zoom = (factor: number) => zoomAt(factor, { x: size.width / 2, y: size.height / 2 });
  const onWheel = (event: KonvaEventObject<WheelEvent>) => {
    event.evt.preventDefault();
    const point = event.target.getStage()?.getPointerPosition();
    if (point) zoomAt(event.evt.deltaY < 0 ? 1.12 : 1 / 1.12, point);
  };
  const onTouchMove = (event: KonvaEventObject<TouchEvent>) => {
    const touches = event.evt.touches;
    if (touches.length < 2) return;
    event.evt.preventDefault();
    const stage = event.target.getStage();
    if (!stage) return;
    stage.stopDrag();
    const center = touchCenter(touches, stage.container());
    const distance = touchDistance(touches);
    const previous = pinch.current;
    if (previous)
      setView((current) => {
        const scale = Math.max(0.2, Math.min(3, (current.scale * distance) / previous.distance));
        const ratio = scale / current.scale;
        return {
          scale,
          x: center.x - (previous.center.x - current.x) * ratio,
          y: center.y - (previous.center.y - current.y) * ratio,
        };
      });
    pinch.current = { distance, center };
  };
  const onTouchEnd = () => {
    pinch.current = null;
  };
  const pan = (dx: number, dy: number) =>
    setView((current) => ({ ...current, x: current.x + dx, y: current.y + dy }));
  return { container, size, view, reset, zoom, pan, setView, onWheel, onTouchMove, onTouchEnd };
}
