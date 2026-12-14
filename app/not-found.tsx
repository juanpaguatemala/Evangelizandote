import Link from "next/link";
import { Cruz } from "@/components/marca";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-lg px-4 py-24 text-center">
      <Cruz className="mx-auto h-10 w-8 text-gold" />
      <h1 className="mt-4 font-display text-4xl font-bold text-marian dark:text-ivory">Este camino no existe</h1>
      <p className="mt-3 text-ink/65 dark:text-ivory/65">La página que buscas no está disponible. Volvamos al día de hoy.</p>
      <Link href="/" className="mt-6 inline-block rounded-full bg-marian px-6 py-2.5 text-sm font-medium text-ivory dark:bg-gold dark:text-night">Ir al inicio</Link>
    </div>
  );
}
