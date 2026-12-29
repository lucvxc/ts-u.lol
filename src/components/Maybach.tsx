"use client";

import { useEffect, useRef } from "react";
import { buildMaybach } from "@/lib/maybach";
import { sound } from "@/lib/sound";
import { stage } from "@/lib/stage";

function drive(canvas: HTMLCanvasElement) {
  const { car, body, light } = buildMaybach();
  let height = 0;
  let speed = 0;
  let tilt = 0;
  let roll = 0;
  let hop = 0;

  return stage(canvas, {
    object: car,
    eye: [1.9, 9.8],
    look: 0.98,
    turn: -0.75,
    spin: 0.3,
    update(seconds, now) {
      const target = sound.beat * 0.2 - 0.03;
      speed += ((target - height) * 260 - speed * 13 + hop) * seconds;
      hop *= Math.exp(-seconds * 18);
      height = Math.min(Math.max(height + speed * seconds, -0.07), 0.42);
      tilt += (Math.sin(now / 520) * sound.beat * 0.045 - tilt) * Math.min(seconds * 12, 1);
      roll += (Math.sin(now / 790) * sound.beat * 0.05 - roll) * Math.min(seconds * 12, 1);
      body.position.y = height;
      body.rotation.set(roll, 0, tilt);
      light.scale.setScalar(1 + sound.beat * 0.12);
    },
    tap: () => (hop = 130),
  });
}

export function Maybach() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => drive(ref.current!), []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="A two-tone Maybach bouncing to the music. Drag to spin it, tap to make it jump."
      className="aspect-16/9 w-full cursor-grab touch-pan-y active:cursor-grabbing"
    />
  );
}
