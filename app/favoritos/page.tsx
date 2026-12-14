import type { Metadata } from "next";
import { ListaFavoritos } from "@/components/personal";

export const metadata: Metadata = { title: "Favoritos", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6">
      <p className="etiqueta">Para volver a ellos</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">Favoritos</h1>
      <p className="mt-3 text-ink/70 dark:text-ivory/70">Las meditaciones, lecturas y oraciones que guardaste.</p>
      <div className="mt-8"><ListaFavoritos /></div>
    </div>
  );
}
