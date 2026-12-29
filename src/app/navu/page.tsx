import { readdir } from "node:fs/promises";
import path from "node:path";
import type { Metadata } from "next";
import Image from "next/image";
import { Back } from "@/components/Back";

export const metadata: Metadata = { title: "navu" };

const kinds = /\.(png|jpe?g|webp|gif|avif)$/i;

const fit = (count: number, shape: number) => {
  const columns = Math.min(Math.ceil(Math.sqrt(count * shape)), count);
  return [`${100 / columns}%`, `${100 / Math.ceil(count / columns)}%`];
};

export default async function Navu() {
  const files = await readdir(path.join(process.cwd(), "public/navu")).catch(() => []);
  const images = files.filter((file) => kinds.test(file)).sort();
  const [width, height] = fit(images.length, 0.5);
  const [wideWidth, wideHeight] = fit(images.length, 1.8);

  return (
    <main className="flex h-dvh flex-col p-4 text-center sm:p-6">
      <Back />
      <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">navu</h1>
      {images.length ? (
        <ul
          style={{ "--w": width, "--h": height, "--ww": wideWidth, "--wh": wideHeight } as React.CSSProperties}
          className="mt-4 flex min-h-0 flex-1 flex-wrap content-center justify-center"
        >
          {images.map((file) => (
            <li key={file} className="h-(--h) w-(--w) p-1.5 landscape:h-(--wh) landscape:w-(--ww)">
              <span className="relative block size-full">
                <Image src={`/navu/${encodeURIComponent(file)}`} alt="" fill unoptimized className="object-contain" />
              </span>
            </li>
          ))}
        </ul>
      ) : (
        <p className="my-auto text-zinc-400">nothing here yet</p>
      )}
    </main>
  );
}
