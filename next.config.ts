import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pics.carti.club",
      },
      {
        protocol: "https",
        hostname: "images-ext-1.discordapp.net",
      },
    ],
  },
};

export default nextConfig;
