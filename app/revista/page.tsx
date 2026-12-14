import type { Metadata } from "next";
import Image from "next/image";
import { BookOpenText, Download } from "lucide-react";
import { getRevistas } from "@/lib/content";
import { MESES } from "@/lib/fechas";

export const metadata: Metadata = {
  title: "Biblioteca digital · Revista mensual",
  description: "Lee o descarga en PDF cada tomo mensual de la revista EvangelizAndo 2027.",
};

export default function Page() {
  const revistas = getRevistas();
  const publicadas = new Set(revistas.map((r) => r.mes.toLowerCase()));
  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6">
      <p className="etiqueta">Biblioteca digital</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">La revista mensual</h1>
      <p className="mt-3 max-w-2xl text-ink/70 dark:text-ivory/70">Cada mes, un tomo impreso y digital. La aplicación es su complemento interactivo.</p>

      <div className="mt-10 space-y-8">
        {revistas.map((r) => (
          <article key={r.id} className="tarjeta grid gap-6 overflow-hidden p-5 sm:grid-cols-[14rem_1fr] sm:p-6">
            <Image src={r.portada} alt={`Portada de EvangelizAndo ${r.anio}, ${r.tomo}, ${r.mes}`} width={540} height={720} className="w-full rounded-xl shadow-lg sm:w-56" />
            <div className="flex flex-col">
              <p className="etiqueta">{r.tomo} · {r.mes} {r.anio}</p>
              <h2 className="mt-1 font-display text-4xl font-semibold text-marian dark:text-ivory">{r.tema}</h2>
              <p className="prosa-sagrada mt-3">{r.descripcion}</p>
              <div className="mt-auto flex flex-wrap gap-3 pt-6">
                <a href={r.pdf} target="_blank" rel="noopener" className="inline-flex items-center gap-2 rounded-full bg-marian px-5 py-2.5 text-sm font-medium text-ivory hover:bg-marian-2 dark:bg-gold dark:text-night">
                  <BookOpenText className="h-4 w-4" /> Leer PDF
                </a>
                <a href={r.pdf} download className="inline-flex items-center gap-2 rounded-full border border-marian/20 px-5 py-2.5 text-sm font-medium text-marian hover:bg-marian/5 dark:border-white/20 dark:text-ivory">
                  <Download className="h-4 w-4" /> Descargar PDF
                </a>
              </div>
            </div>
          </article>
        ))}
      </div>

      <h2 className="mt-14 font-display text-3xl font-semibold text-marian dark:text-ivory">Próximos tomos</h2>
      <ul className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4 lg:grid-cols-6">
        {MESES.filter((m) => !publicadas.has(m)).map((m) => (
          <li key={m} className="flex aspect-[3/4] flex-col items-center justify-center rounded-xl border border-dashed border-marian/20 p-3 text-center dark:border-white/15">
            <span className="font-display text-xl font-semibold capitalize text-marian/70 dark:text-ivory/70">{m}</span>
            <span className="mt-1 text-[0.65rem] uppercase tracking-wider text-ink/40 dark:text-ivory/40">Próxima publicación</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
