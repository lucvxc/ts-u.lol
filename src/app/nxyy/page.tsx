import type { Metadata } from "next";
import { Back } from "@/components/Back";
import { Clip } from "@/components/Clip";

export const metadata: Metadata = { title: "nxyy" };

export default function Nxyy() {
  return (
    <main className="flex h-dvh flex-col items-center gap-4 p-6 text-center">
      <Back />
      <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">site dedicated to nxyy</h1>
      <Clip src="https://cdn.june.lat/4vwbjs8.mp4" className="min-h-0 w-full flex-1 object-contain" />
      <p className="text-xs text-zinc-400">click anywhere to hear audio btw.</p>
    </main>
  );
}
