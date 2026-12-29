"use client";

import { type ReactNode, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { pause, play } from "@/lib/sound";

const silent = ["/nxyy", "/idek"];

export function Enter({ children }: { children: ReactNode }) {
  const [isIn, setIsIn] = useState(false);
  const hasMusic = !silent.includes(usePathname());

  useEffect(() => {
    if (isIn && hasMusic) play();
    else pause();
  }, [isIn, hasMusic]);

  return (
    <>
      <div inert={!isIn} className={`flex-1 transition duration-1000 ${isIn ? "" : "scale-90 opacity-0"}`}>
        {children}
      </div>
      <button
        type="button"
        inert={isIn}
        onClick={() => {
          play();
          setIsIn(true);
        }}
        className={`fixed inset-0 z-50 cursor-pointer bg-black/60 text-2xl font-semibold tracking-[0.3em] uppercase backdrop-blur-xl transition duration-700 ${isIn ? "pointer-events-none opacity-0" : ""}`}
      >
        <span className="animate-pulse">click to enter</span>
      </button>
    </>
  );
}
