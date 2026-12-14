import { notFound, redirect } from "next/navigation";
import { getLibro, getReto, getRetos } from "@/lib/content";
import { VistaDiaReto } from "@/components/vista-reto";

export const dynamicParams = false;

export function generateStaticParams() {
  return getRetos().flatMap((r) => r.items.map((i) => ({ id: r.id, dia: String(i.dia) })));
}

export default async function Page({ params }: { params: Promise<{ id: string; dia: string }> }) {
  const { id, dia } = await params;
  const reto = getReto(id);
  if (!reto || !reto.items.some((i) => i.dia === Number(dia))) notFound();
  if (reto.slug) redirect(`/${reto.slug}/${dia}`);
  return <VistaDiaReto reto={reto} dia={Number(dia)} libro={getLibro(reto.textoFuente)} />;
}
