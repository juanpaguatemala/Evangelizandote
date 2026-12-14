"use client";

import Link from "next/link";
import { Check } from "lucide-react";
import type { DiaResumen } from "@/types/contenido";
import { DIAS_CORTOS, MESES, diaSemanaLunes } from "@/lib/fechas";
import { useDatos, useMontado } from "@/lib/store";
import { PuntoLiturgico } from "./marca";

export function CalendarioMes({
  mes,
  dias,
  hoy,
  seleccionado,
  compacto = false,
}: {
  mes: number;
  dias: DiaResumen[];
  hoy?: string;
  seleccionado?: string;
  compacto?: boolean;
}) {
  const { encuentros } = useDatos();
  const montado = useMontado();
  const vacios = dias.length ? diaSemanaLunes(dias[0].fecha) : 0;
  const disponibles = dias.filter((d) => d.disponible).length;

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between">
        <h3 className="font-display text-2xl font-semibold capitalize text-marian dark:text-ivory">{MESES[mes - 1]}</h3>
        {disponibles === 0 ? (
          <span className="text-[0.7rem] font-medium uppercase tracking-wider text-ink/45 dark:text-ivory/45">Próxima publicación</span>
        ) : (
          <span className="text-[0.7rem] font-medium uppercase tracking-wider text-gold">{disponibles} días publicados</span>
        )}
      </div>
      <div className="grid grid-cols-7 gap-1 text-center" role="grid" aria-label={`Calendario de ${MESES[mes - 1]}`}>
        {DIAS_CORTOS.map((d) => (
          <div key={d} role="columnheader" className="pb-1 text-[0.65rem] font-semibold uppercase tracking-wider text-ink/45 dark:text-ivory/45">
            {compacto ? d[0] : d}
          </div>
        ))}
        {Array.from({ length: vacios }).map((_, i) => <div key={`v${i}`} />)}
        {dias.map((d) => {
          const n = Number(d.fecha.slice(8));
          const hecho = montado && Boolean(encuentros[d.fecha]);
          const esHoy = d.fecha === hoy;
          const sel = d.fecha === seleccionado;
          const fuerte = d.rango === "solemnidad" || d.rango === "fiesta" || d.rango === "domingo";
          return (
            <Link
              key={d.fecha}
              href={`/dia/${d.fecha}`}
              role="gridcell"
              title={`${n} de ${MESES[mes - 1]}${d.celebracion ? ` · ${d.celebracion}` : ""}${d.disponible ? "" : " · próxima publicación"}`}
              aria-label={`${n} de ${MESES[mes - 1]}${d.celebracion ? `, ${d.celebracion}` : ""}${hecho ? ", completado" : ""}${d.disponible ? "" : ", próxima publicación"}`}
              aria-current={esHoy ? "date" : undefined}
              className={`group relative flex aspect-square flex-col items-center justify-center rounded-xl text-sm transition
                ${sel ? "bg-marian text-ivory dark:bg-gold dark:text-night" : d.disponible ? "bg-white hover:bg-gold-light/30 dark:bg-white/5 dark:hover:bg-white/10" : "text-ink/35 hover:bg-marian/5 dark:text-ivory/30 dark:hover:bg-white/5"}
                ${esHoy && !sel ? "ring-2 ring-gold" : ""}
                ${fuerte && !sel ? "font-semibold" : ""}`}
            >
              <span className={d.rango === "solemnidad" && !sel ? "text-marian dark:text-gold-light" : ""}>{n}</span>
              <span className="mt-0.5 flex h-2 items-center gap-0.5">
                <PuntoLiturgico color={d.colorLiturgico} className="h-1.5 w-1.5" />
                {hecho && <Check className="h-2.5 w-2.5 text-lit-verde" strokeWidth={3} aria-hidden />}
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

export function LeyendaCalendario() {
  const colores = [["blanco", "Blanco"], ["verde", "Verde"], ["rojo", "Rojo"], ["morado", "Morado"], ["rosa", "Rosa"]];
  return (
    <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-ink/65 dark:text-ivory/60">
      {colores.map(([c, n]) => (
        <span key={c} className="inline-flex items-center gap-1.5"><PuntoLiturgico color={c} />{n}</span>
      ))}
      <span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-md bg-white ring-1 ring-marian/10 dark:bg-white/10" />Contenido disponible</span>
      <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5 text-lit-verde" strokeWidth={3} />Completado</span>
      <span className="inline-flex items-center gap-1.5"><span className="h-4 w-4 rounded-md ring-2 ring-gold" />Hoy</span>
      <span className="inline-flex items-center gap-1.5"><b className="font-semibold">17</b>Solemnidad, fiesta o domingo</span>
    </div>
  );
}
