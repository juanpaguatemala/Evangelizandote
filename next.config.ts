import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Páginas estáticas: los metadatos (título, Open Graph) van siempre en <head>,
  // sin streaming, para buscadores, WhatsApp y una hidratación estable.
  htmlLimitedBots: /.*/,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      {
        source: "/sw.js",
        headers: [
          { key: "Cache-Control", value: "no-cache, no-store, must-revalidate" },
          { key: "Service-Worker-Allowed", value: "/" },
        ],
      },
    ];
  },
};

export default nextConfig;
