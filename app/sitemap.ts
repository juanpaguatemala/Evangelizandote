import type { MetadataRoute } from "next";
import { getResumenes, getRetos } from "@/lib/content";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://evangelizando2027.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const fijas = ["", "/calendario", "/proverbios", "/retos", "/jacobeo", "/revista", "/acerca"].map((r) => ({ url: `${SITE}${r}`, changeFrequency: "weekly" as const, priority: r === "" ? 1 : 0.7 }));
  const dias = getResumenes().filter((d) => d.disponible).map((d) => ({ url: `${SITE}/dia/${d.fecha}`, priority: 0.8 }));
  const retos = getRetos().flatMap((r) => r.items.map((i) => ({ url: `${SITE}${r.slug ? `/${r.slug}` : `/retos/${r.id}`}/${i.dia}`, priority: 0.6 })));
  return [...fijas, ...dias, ...retos];
}
