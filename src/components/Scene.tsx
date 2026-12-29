"use client";

import { mint } from "@/lib/coins";
import { listen } from "@/lib/sound";
import { type Frame, useCanvas } from "@/lib/useCanvas";

const pointer = { x: -999, y: -999 };
if (typeof window !== "undefined") {
  addEventListener("pointermove", ({ clientX, clientY }) => Object.assign(pointer, { x: clientX, y: clientY }));
}

const reach = 150;
let faces: ReturnType<typeof mint> | undefined;

const drops = Array.from({ length: 42 }, (_, index) => {
  const depth = 0.35 + (index / 42) * 0.65;
  return {
    kind: index % 3,
    depth,
    size: 20 + depth * 52,
    x: Math.random(),
    y: Math.random() * 1.2 - 0.1,
    pushX: 0,
    pushY: 0,
    spin: Math.random() * 6,
    turn: (0.8 + Math.random() * 1.6) * (index % 2 ? 1 : -1),
  };
});

function drawCoins({ context, width, height, seconds }: Frame, bass: number) {
  faces ??= mint();
  const isSmall = width < 640;
  for (const drop of isSmall ? drops.filter((_, index) => index % 2) : drops) {
    const { depth, kind } = drop;
    const size = drop.size * (isSmall ? 0.7 : 1);
    drop.y += (seconds * depth * (90 + bass * 260)) / height;
    drop.spin += seconds * drop.turn * (1 + bass * 2);
    if (drop.y * height > height + size) Object.assign(drop, { x: Math.random(), y: -size / height });

    const x = drop.x * width + drop.pushX;
    const y = drop.y * height + drop.pushY;
    const away = Math.hypot(x - pointer.x, y - pointer.y) || 1;
    if (away < reach) {
      const force = (1 - away / reach) * 900 * seconds;
      drop.pushX += ((x - pointer.x) / away) * force;
      drop.pushY += ((y - pointer.y) / away) * force;
    }
    drop.pushX *= 1 - seconds * 1.5;
    drop.pushY *= 1 - seconds * 1.5;

    const flat = Math.max(Math.abs(Math.cos(drop.spin)), 0.04);
    const thick = Math.sin(drop.spin) * size * 0.1 * Math.sign(Math.cos(drop.spin) || 1);
    context.save();
    context.globalAlpha = 0.25 + depth * 0.75;
    context.translate(x, y);
    context.rotate(drop.turn * 0.18);
    context.fillStyle = faces[kind].edge;
    for (let layer = 4; layer > 0; layer--) {
      context.beginPath();
      context.ellipse((thick * layer) / 4, 0, (size / 2) * flat, size / 2, 0, 0, Math.PI * 2);
      context.fill();
    }
    context.drawImage(faces[kind].face, (-size / 2) * flat, -size / 2, size * flat, size);
    context.restore();
  }
}

function draw(frame: Frame) {
  const { bass, beat } = listen(frame.seconds);
  document.documentElement.style.setProperty("--beat", beat.toFixed(3));
  drawCoins(frame, bass);
}

export function Scene() {
  const ref = useCanvas(draw);
  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 size-full" />;
}
