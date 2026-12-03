import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Use standalone mode when building inside Docker, default for Vercel
  output: process.env.DOCKER_BUILD === "1" ? "standalone" : undefined,
  allowedDevOrigins: [
    "10.192.6.15",
    "192.168.*.*",
    "10.*.*.*",
    "*.trycloudflare.com",
    "*.lhr.life",
    "*.loca.lt",
  ],
};

export default nextConfig;
