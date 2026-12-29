import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { FiArrowUpRight } from "react-icons/fi";
import { Back } from "@/components/Back";

export const metadata: Metadata = { title: "archive" };

const sites = [
  { name: "heist", icon: "/sites/heist.png" },
  { name: "bleed", icon: "/sites/bleed.png" },
  { name: "swan", icon: "/sites/swan.png", tile: "bg-white" },
  { name: "bhop", icon: "/sites/bhop.webp" },
  { name: "joyclen", icon: "/sites/joyclen.webp" },
  { name: "rive", link: "/idek" },
];

export default function Archive() {
  return (
    <main className="mx-auto w-full max-w-xl px-6 py-12">
      <Back />
      <h1 className="mt-8 text-3xl font-bold tracking-tight">archive</h1>
      <ul className="mt-6 rounded-3xl border border-white/15 bg-black/60 p-3 backdrop-blur-xl">
        {sites.map(({ name, icon, link, tile = "bg-white/10" }) => (
          <li key={name}>
            <Link
              href={link ?? `https://envyi.ng/${name}`}
              className="group flex items-center gap-4 rounded-xl px-3 py-2.5 transition-colors hover:bg-white/5"
            >
              <span className={`grid size-11 place-items-center overflow-hidden rounded-lg font-semibold ${tile}`}>
                {icon ? <Image src={icon} alt="" width={44} height={44} className="size-full object-cover" /> : name[0]}
              </span>
              <span>
                <span className="block font-medium">{name}</span>
                <span className="block text-sm text-zinc-400">{link ? "web, bot and api" : `envyi.ng/${name}`}</span>
              </span>
              <FiArrowUpRight className="ml-auto size-5 text-zinc-600 transition-colors group-hover:text-white" />
            </Link>
          </li>
        ))}
      </ul>
    </main>
  );
}
