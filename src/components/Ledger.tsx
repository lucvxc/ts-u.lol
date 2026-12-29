"use client";

import { useEffect, useRef } from "react";
import { Group } from "three";
import { buildLedger } from "@/lib/ledger";
import { sound } from "@/lib/sound";
import { stage } from "@/lib/stage";

function hold(canvas: HTMLCanvasElement) {
  const { wallet, cover, buttons, flip } = buildLedger();
  const holder = new Group();
  wallet.position.x = -1;
  holder.add(wallet);
  let isOpen = true;
  let angle = 0;

  return stage(canvas, {
    object: holder,
    eye: [0.4, 30],
    look: 0,
    turn: 0.35,
    update(seconds, now) {
      angle += ((isOpen ? -2.3 : 0) - angle) * Math.min(seconds * 5, 1);
      cover.rotation.z = angle;
      wallet.position.y = Math.sin(now / 900) * 0.15 + sound.beat * 0.25 - 1.5;
      wallet.rotation.set(-0.12, Math.sin(now / 1300) * 0.14, 0.12);
    },
    tap(hit) {
      const button = buttons.find((item) => item === hit);
      if (button) flip(button.userData.step);
      else if (hit.parent === cover) isOpen = !isOpen;
      else flip(1);
    },
  });
}

export function Ledger() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => hold(ref.current!), []);

  return (
    <canvas
      ref={ref}
      role="img"
      aria-label="A Ledger wallet showing $320,000 in Bitcoin. Drag to spin it, tap the buttons to change the screen."
      className="aspect-square w-full cursor-grab touch-pan-y active:cursor-grabbing max-sm:aspect-5/4"
    />
  );
}
