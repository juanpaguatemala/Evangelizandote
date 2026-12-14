import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Trophy } from "lucide-react";
import { getRetos } from "@/lib/content";
import { fechaCorta } from "@/lib/fechas";
import { ProgresoReto } from "@/components/varios";

export const metadata: Metadata = {
  title: "Retos bíblicos",
  description: "Retos de lectura bíblica para crecer en la fe día a día.",
};

export default function Page() {
  const retos = getRetos();
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="etiqueta">Crecer día a día</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">Retos bíblicos</h1>
      <p className="mt-3 max-w-xl text-ink/70 dark:text-ivory/70">Cada mes puede traer un reto de lectura. Marca tu avance y recibe un reconocimiento al terminar.</p>
      <ul className="mt-8 grid gap-4 sm:grid-cols-2">
        {retos.map((r) => (
          <li key={r.id}>
            <Link href={r.slug ? `/${r.slug}` : `/retos/${r.id}`} className="tarjeta group flex h-full flex-col p-6 transition hover:-translate-y-0.5 hover:border-gold/40">
              <Trophy className="h-6 w-6 text-gold" />
              <p className="etiqueta mt-4">{fechaCorta(r.inicio)} – {fechaCorta(r.fin)}</p>
              <h2 className="mt-1 font-display text-2xl font-semibold text-marian dark:text-ivory">{r.titulo}</h2>
              <p className="mt-1 text-sm text-ink/65 dark:text-ivory/65">{r.lema}</p>
              <div className="mt-5"><ProgresoReto id={r.id} total={r.items.length} /></div>
              <span className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-marian group-hover:text-gold dark:text-gold-light">Abrir reto <ArrowRight className="h-4 w-4" /></span>
            </Link>
          </li>
        ))}
        <li className="flex flex-col justify-center rounded-2xl border border-dashed border-marian/20 p-6 text-sm text-ink/55 dark:border-white/15 dark:text-ivory/55">
          <p className="font-display text-xl font-semibold text-marian/70 dark:text-ivory/70">Próximos retos</p>
          <p className="mt-1">Se anunciarán con cada edición mensual de la revista.</p>
        </li>
      </ul>
    </div>
  );
}
