import { useEffect, useRef } from "react";

export type Frame = { context: CanvasRenderingContext2D; width: number; height: number; seconds: number };

export function useCanvas(draw: (frame: Frame) => void) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const context = canvas.getContext("2d")!;
    const scale = Math.min(devicePixelRatio, 2);
    const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0;
    let last = performance.now();

    const render = (now: number) => {
      const { clientWidth: width, clientHeight: height } = canvas;
      if (canvas.width !== Math.round(width * scale) || canvas.height !== Math.round(height * scale)) {
        canvas.width = Math.round(width * scale);
        canvas.height = Math.round(height * scale);
      }
      context.setTransform(scale, 0, 0, scale, 0, 0);
      context.clearRect(0, 0, width, height);
      draw({ context, width, height, seconds: Math.min((now - last) / 1000, 0.05) });
      last = now;
      if (!isStill) request = requestAnimationFrame(render);
    };

    request = requestAnimationFrame(render);
    return () => cancelAnimationFrame(request);
  }, [draw]);

  return ref;
}
