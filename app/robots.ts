import type { MetadataRoute } from "next";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://evangelizando2027.vercel.app";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/diario", "/favoritos", "/mi-camino"] }],
    sitemap: `${SITE}/sitemap.xml`,
  };
}
