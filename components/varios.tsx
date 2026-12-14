"use client";

import { useDatos, useMontado } from "@/lib/store";
import { BarraProgreso } from "./progreso";

export function ProgresoReto({ id, total }: { id: string; total: number }) {
  const { retos } = useDatos();
  const montado = useMontado();
  return <BarraProgreso valor={montado ? Object.keys(retos[id] ?? {}).length : 0} total={total} etiqueta="Tu avance" />;
}
