"use client";

import { useEffect } from "react";
import { type Frame, useCanvas } from "@/lib/useCanvas";

type Spark = { x: number; y: number; speedX: number; speedY: number; size: number; age: number; life: number; color: string };

const pixel = 3;
const step = 1 / 12;
const colors = ["#1d4ed8", "#2563ff", "#5b8cff", "#a9c4ff"];
const sparks: Spark[] = [];
let waited = 0;

function star(context: CanvasRenderingContext2D, x: number, y: number, reach: number) {
  const long = (reach * 2 + 1) * pixel;
  context.fillRect(x - reach * pixel, y, long, pixel);
  context.fillRect(x, y - reach * pixel, pixel, long);
  if (reach > 1) context.fillRect(x - pixel, y - pixel, pixel * 3, pixel * 3);
}

const snap = (value: number) => Math.round(value / pixel) * pixel;

function burst(x: number, y: number, count: number, force: number) {
  for (let index = 0; index < count && sparks.length < 500; index++) {
    sparks.push({
      x: x + (Math.random() - 0.5) * 20,
      y: y + (Math.random() - 0.5) * 20,
      speedX: (Math.random() - 0.5) * force,
      speedY: (Math.random() - 0.7) * force,
      size: 1 + Math.floor(Math.random() ** 1.5 * 3),
      age: 0,
      life: 1.5 + Math.random() * 1.5,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }
}

function fall() {
  for (let index = sparks.length - 1; index >= 0; index--) {
    const spark = sparks[index];
    spark.age += step;
    if (spark.age >= spark.life) {
      sparks.splice(index, 1);
      continue;
    }
    spark.speedX *= 0.88;
    spark.speedY += (70 - spark.speedY) * 0.14;
    spark.x += spark.speedX * step;
    spark.y += spark.speedY * step;
  }
}

function draw({ context, seconds }: Frame) {
  waited += seconds;
  while (waited >= step) {
    waited -= step;
    fall();
  }
  for (const { x, y, size, age, life, color } of sparks) {
    context.globalAlpha = Math.ceil((1 - age / life) * 4) / 4;
    context.fillStyle = color;
    star(context, snap(x), snap(y), size - (Math.floor(age * 4 + life * 9) % 2));
  }
  context.globalAlpha = 1;
}

export function Sparks() {
  const ref = useCanvas(draw);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const move = ({ clientX, clientY }: PointerEvent) => burst(clientX, clientY, 1, 60);
    const press = ({ clientX, clientY }: PointerEvent) => burst(clientX, clientY, 28, 420);
    addEventListener("pointermove", move);
    addEventListener("pointerdown", press);
    return () => {
      removeEventListener("pointermove", move);
      removeEventListener("pointerdown", press);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="pointer-events-none fixed inset-0 z-60 size-full" />;
}
