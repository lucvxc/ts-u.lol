"use client";

import { useEffect, useRef } from "react";

export function Clip({ src, className }: { src: string; className: string }) {
  const ref = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = ref.current;
    if (!video) return;

    video.play().catch(() => {
      video.muted = true;
      video.play().catch(() => {});
    });

    const unmute = () => {
      video.muted = false;
      video.play().catch(() => {});
    };
    addEventListener("click", unmute, { once: true });
    return () => removeEventListener("click", unmute);
  }, []);

  return <video ref={ref} src={src} autoPlay loop playsInline className={className} />;
}
