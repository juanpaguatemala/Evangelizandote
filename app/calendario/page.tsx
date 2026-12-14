import type { Metadata } from "next";
import { getResumenes } from "@/lib/content";
import { VistaCalendario } from "@/components/vista-calendario";

export const metadata: Metadata = {
  title: "Calendario litúrgico 2027",
  description: "Los doce meses de 2027 con tiempos litúrgicos, colores, solemnidades, fiestas y domingos.",
};

export default function Page() {
  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <p className="etiqueta">Año litúrgico · Ciclo B · Año I</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">Calendario 2027</h1>
      <p className="mt-3 max-w-2xl text-ink/70 dark:text-ivory/70">
        Tiempos, colores y celebraciones de todo el año. Enero ya tiene su contenido completo; los demás meses se irán publicando.
      </p>
      <div className="mt-8"><VistaCalendario resumenes={getResumenes()} /></div>
      <p className="mt-10 text-xs leading-relaxed text-ink/50 dark:text-ivory/45">
        Calendario general calculado según las normas del Calendario Romano. Las celebraciones propias de Guatemala y los posibles traslados (Epifanía, Ascensión, Corpus Christi) están pendientes de cotejo con la Conferencia Episcopal de Guatemala. En enero se muestran las celebraciones indicadas por la revista.
      </p>
    </div>
  );
}
