import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getReto } from "@/lib/content";
import { VistaReto } from "@/components/vista-reto";

export const metadata: Metadata = {
  title: "Proverbios Challenge",
  description: "31 capítulos, 31 días de sabiduría. Lee un capítulo del libro de Proverbios cada día de enero de 2027.",
};

export default function Page() {
  const reto = getReto("proverbios");
  if (!reto) notFound();
  return <VistaReto reto={reto} />;
}
