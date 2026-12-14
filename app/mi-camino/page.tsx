import type { Metadata } from "next";
import { getResumenes, getRetos } from "@/lib/content";
import { MiCamino } from "@/components/personal";
import { BotonInstalar, DescargarSinConexion } from "@/components/pwa";

export const metadata: Metadata = { title: "Mi camino", robots: { index: false } };

export default function Page() {
  const resumenes = getResumenes();
  const retos = getRetos();
  const rutas = [
    "/", "/calendario", "/proverbios", "/diario", "/favoritos", "/mi-camino", "/jacobeo", "/revista",
    ...resumenes.filter((d) => d.disponible).map((d) => `/dia/${d.fecha}`),
    ...retos.flatMap((r) => r.items.map((i) => (r.slug ? `/${r.slug}/${i.dia}` : `/retos/${r.id}/${i.dia}`))),
  ];
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="etiqueta">365 días caminando con Cristo</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">Mi camino</h1>
      <p className="mt-3 text-ink/70 dark:text-ivory/70">Tu progreso, tu historial y tus preferencias.</p>
      <div className="mt-8"><MiCamino resumenes={resumenes} retos={retos.map((r) => ({ id: r.id, titulo: r.titulo, total: r.items.length }))} /></div>
      <section className="tarjeta mt-10 p-6">
        <h2 className="font-display text-3xl font-semibold text-marian dark:text-ivory">Aplicación y lectura sin conexión</h2>
        <p className="mt-2 text-sm text-ink/70 dark:text-ivory/70">Instala EvangelizAndo en tu pantalla de inicio y guarda los contenidos publicados para leerlos aunque no tengas internet.</p>
        <div className="mt-5 flex flex-wrap items-start gap-4">
          <BotonInstalar />
          <DescargarSinConexion rutas={rutas} etiqueta="Guardar los contenidos publicados" />
        </div>
      </section>
    </div>
  );
}
