import type { Metadata } from "next";
import { Poppins } from "next/font/google";
import { Enter } from "@/components/Enter";
import { Scene } from "@/components/Scene";
import { Sparks } from "@/components/Sparks";
import "./globals.css";

const poppins = Poppins({
  variable: "--font-poppins",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
});

export const metadata: Metadata = {
  title: { default: "ts u???", template: "%s · ts u???" },
  description: "nxyy and the archives",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${poppins.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col text-white">
        <Scene />
        <Enter>{children}</Enter>
        <Sparks />
      </body>
    </html>
  );
}
