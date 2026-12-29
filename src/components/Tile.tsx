"use client";

import type { PointerEvent } from "react";
import Link from "next/link";

function tilt({ currentTarget, clientX, clientY }: PointerEvent<HTMLElement>) {
  const { left, top, width, height } = currentTarget.getBoundingClientRect();
  const x = (clientX - left) / width;
  const y = (clientY - top) / height;
  currentTarget.style.setProperty("--x", `${x * 100}%`);
  currentTarget.style.setProperty("--y", `${y * 100}%`);
  currentTarget.style.transform = `perspective(700px) rotateX(${(0.5 - y) * 14}deg) rotateY(${(x - 0.5) * 14}deg) scale(1.03)`;
}

type TileProps = { href: string; name: string; isOrange?: boolean };

export function Tile({ href, name, isOrange }: TileProps) {
  return (
    <Link
      href={href}
      onPointerMove={tilt}
      onPointerLeave={({ currentTarget }) => (currentTarget.style.transform = "")}
      className={`group relative grid h-14 place-items-center overflow-hidden rounded-md text-xl font-bold tracking-tight transition-transform duration-200 ease-out ${
        isOrange
          ? "bg-linear-to-br from-[#ffb347] to-[#f7931a] text-black"
          : "bg-linear-to-br from-[#2563ff] to-[#0a1c5c]"
      }`}
    >
      <span
        aria-hidden="true"
        className="absolute inset-0 bg-[radial-gradient(260px_circle_at_var(--x)_var(--y),#ffffff4d,transparent)] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
      />
      {isOrange && (
        <span
          aria-hidden="true"
          className="absolute inset-y-0 left-0 w-1/3 animate-shine bg-linear-to-r from-transparent via-white/60 to-transparent"
        />
      )}
      <span className="relative">{name}</span>
    </Link>
  );
}
