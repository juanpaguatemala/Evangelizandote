import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getLibro, getReto } from "@/lib/content";
import { VistaDiaReto } from "@/components/vista-reto";

export const dynamicParams = false;

export function generateStaticParams() {
  return (getReto("proverbios")?.items ?? []).map((i) => ({ dia: String(i.dia) }));
}

export async function generateMetadata({ params }: { params: Promise<{ dia: string }> }): Promise<Metadata> {
  const { dia } = await params;
  const it = getReto("proverbios")?.items.find((i) => i.dia === Number(dia));
  return it ? { title: `${it.referencia} · ${it.titulo}`, description: `Proverbios Challenge, día ${it.dia}: ${it.desafio}` } : {};
}

export default async function Page({ params }: { params: Promise<{ dia: string }> }) {
  const { dia } = await params;
  const reto = getReto("proverbios");
  if (!reto || !reto.items.some((i) => i.dia === Number(dia))) notFound();
  return <VistaDiaReto reto={reto} dia={Number(dia)} libro={getLibro(reto.textoFuente)} />;
}
