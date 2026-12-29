import { Ledger } from "@/components/Ledger";
import { Maybach } from "@/components/Maybach";
import { Tile } from "@/components/Tile";

export default function Home() {
  return (
    <main className="flex min-h-dvh flex-col items-center overflow-x-clip px-4 pt-5 text-center max-sm:pt-10">
      <h1 className="origin-top translate-y-[calc(var(--beat,0)*1.2rem)] scale-[calc(1+var(--beat,0)*0.035)] bg-linear-to-b from-white from-40% to-[#5b8cff] bg-clip-text text-[11.6vw] leading-none font-extrabold tracking-[-0.06em] whitespace-nowrap text-transparent uppercase">
        this shit u HOF
      </h1>
      <nav className="mt-8 grid w-full max-w-4xl gap-3 sm:grid-cols-3">
        <Tile href="/nxyy" name="nxyy" />
        <Tile href="/navu" name="navu" />
        <Tile href="/archive" name="archive" isOrange />
      </nav>
      <div className="mt-auto grid w-full max-w-7xl items-end sm:grid-cols-[2fr_3fr]">
        <Ledger />
        <Maybach />
      </div>
    </main>
  );
}
