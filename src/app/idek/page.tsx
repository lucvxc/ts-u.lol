"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { FiDownload } from "react-icons/fi";

export default function Idek() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.play().catch(() => {
      video.muted = true;
      video.play();
    });

    const unmute = () => {
      video.muted = false;
      video.play();
    };
    window.addEventListener("click", unmute, { once: true });
    return () => window.removeEventListener("click", unmute);
  }, []);

  return (
    <div className="relative flex h-screen w-screen items-center justify-center overflow-hidden bg-black font-sans">
      <video
        ref={videoRef}
        src="https://pics.carti.club/IMG_7449.MP4"
        autoPlay
        loop
        playsInline
        preload="auto"
        controls={false}
        className="absolute inset-0 h-full w-full transform-gpu object-cover will-change-transform"
      />
      <div className="absolute inset-0 bg-black/40" />

      <p className="absolute top-6 left-1/2 -translate-x-1/2 text-xs text-white/70">
        click anywhere for audio
      </p>

      <div className="relative flex items-center gap-6 px-4">
        <Image
          src="https://pics.carti.club/image.png"
          alt=""
          width={603}
          height={88}
          className="w-md h-32 rounded-xl shadow-[0_5px_14px_rgba(0,0,0,0.3)]"
        />

        <div className="flex flex-col gap-4">
          <a
            href="https://pics.carti.club/riveprojects.tar.gz"
            download="riveprojects.tar.gz"
            className="group flex w-64 items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/10 px-5 py-3.5 text-sm font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_5px_14px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-150 hover:bg-white/15 hover:shadow-[0_1px_0_rgba(255,255,255,0.3)_inset,0_7px_18px_rgba(0,0,0,0.38)] active:scale-[0.97] active:bg-white/20"
          >
            <span>rive-web/bot</span>
            <FiDownload className="h-4 w-4 text-white/70 transition-colors group-hover:text-white" />
          </a>

          <a
            href="https://pics.carti.club/project.tar.gz"
            download="project.tar.gz"
            className="group flex w-64 items-center justify-between gap-3 rounded-2xl border border-white/10 bg-white/10 px-5 py-3.5 text-sm font-medium text-white shadow-[0_1px_0_rgba(255,255,255,0.25)_inset,0_5px_14px_rgba(0,0,0,0.3)] backdrop-blur-xl transition-all duration-150 hover:bg-white/15 hover:shadow-[0_1px_0_rgba(255,255,255,0.3)_inset,0_7px_18px_rgba(0,0,0,0.38)] active:scale-[0.97] active:bg-white/20"
          >
            <span>rive-api</span>
            <FiDownload className="h-4 w-4 text-white/70 transition-colors group-hover:text-white" />
          </a>
        </div>
      </div>

      <Image
        src="https://images-ext-1.discordapp.net/external/sQoSYoGzLGmyQ7vF_8F8gRpwa1idVoTXlMvfhidOgEI/https/imgs.search.brave.com/KcC_eris5zcDH-Ox7k9Y0n9nbc4M52jXGZ6WSHsc6OU/rs%3Afit%3A860%3A0%3A0%3A0/g%3Ace/aHR0cHM6Ly9tZWRp/YTEudGVub3IuY29t/L20vajdfUUxfSTNT/eFFBQUFBZC9heWFu/b2tvamktZG9uJ3Qt/cmVhY3QtYXlhbm9r/b2ppLmdpZg.gif"
        alt=""
        width={256}
        height={144}
        unoptimized
        className="absolute bottom-6 left-1/2 w-64 -translate-x-1/2 rounded-lg"
      />
    </div>
  );
}
