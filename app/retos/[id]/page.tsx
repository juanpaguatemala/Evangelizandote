import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { getReto, getRetos } from "@/lib/content";
import { VistaReto } from "@/components/vista-reto";

export const dynamicParams = false;

export function generateStaticParams() {
  return getRetos().map((r) => ({ id: r.id }));
}

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  const r = getReto(id);
  return r ? { title: r.titulo, description: r.descripcion } : {};
}

export default async function Page({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const reto = getReto(id);
  if (!reto) notFound();
  if (reto.slug) redirect(`/${reto.slug}`);
  return <VistaReto reto={reto} />;
}
