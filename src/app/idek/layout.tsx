import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "ts u?? (rive dump)",
  description: "rive dump",
  openGraph: {
    title: "ts u?? (rive dump)",
    description: "rive dump",
  },
  twitter: {
    title: "ts u?? (rive dump)",
    description: "rive dump",
  },
};

export default function IdekLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return children;
}
