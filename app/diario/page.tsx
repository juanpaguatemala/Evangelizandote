import type { Metadata } from "next";
import { ListaDiario } from "@/components/personal";

export const metadata: Metadata = { title: "Mi diario espiritual", robots: { index: false } };

export default function Page() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="etiqueta">Privado · Solo en este dispositivo</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">Mi diario espiritual</h1>
      <p className="mt-3 text-ink/70 dark:text-ivory/70">¿Qué me dice Dios hoy? ¿Por qué doy gracias? ¿Qué necesito cambiar? Tus anotaciones de cada día, reunidas.</p>
      <div className="mt-8"><ListaDiario /></div>
    </div>
  );
}
