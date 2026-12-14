"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, LayoutGrid, List } from "lucide-react";
import type { DiaResumen } from "@/types/contenido";
import { ANIO, MESES, fechaLarga, hoyGuatemala } from "@/lib/fechas";
import { CalendarioMes, LeyendaCalendario } from "./calendario-mes";
import { PuntoLiturgico, RANGO_TEXTO } from "./marca";

export function VistaCalendario({ resumenes }: { resumenes: DiaResumen[] }) {
  const [hoy, setHoy] = useState<string | undefined>();
  const [mes, setMes] = useState(1);
  const [vista, setVista] = useState<"mes" | "anio">("mes");
  useEffect(() => {
    const h = hoyGuatemala();
    // eslint-disable-next-line react-hooks/set-state-in-effect -- la fecha local solo se conoce en el cliente
    setHoy(h);
    if (h.startsWith(String(ANIO))) setMes(Number(h.slice(5, 7)));
  }, []);
  const diasMes = (m: number) => resumenes.filter((d) => Number(d.fecha.slice(5, 7)) === m);
  const destacados = diasMes(mes).filter((d) => ["solemnidad", "fiesta", "domingo", "memoria", "conmemoracion"].includes(d.rango) || d.nota);

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex rounded-full border border-marian/15 bg-white p-1 dark:border-white/15 dark:bg-white/5" role="group" aria-label="Vista">
          {([["mes", "Mes", List], ["anio", "Año completo", LayoutGrid]] as const).map(([v, n, I]) => (
            <button key={v} type="button" onClick={() => setVista(v)} aria-pressed={vista === v}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm ${vista === v ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "text-marian dark:text-ivory/80"}`}>
              <I className="h-4 w-4" />{n}
            </button>
          ))}
        </div>
        <LeyendaCalendario />
      </div>

      {vista === "anio" ? (
        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 12 }, (_, i) => (
            <div key={i} className="tarjeta p-4"><CalendarioMes mes={i + 1} dias={diasMes(i + 1)} hoy={hoy} compacto /></div>
          ))}
        </div>
      ) : (
        <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_1fr]">
          <div className="tarjeta p-5 sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <button type="button" onClick={() => setMes((m) => Math.max(1, m - 1))} disabled={mes === 1} className="grid h-10 w-10 place-items-center rounded-full hover:bg-marian/5 disabled:opacity-30 dark:hover:bg-white/5" aria-label="Mes anterior"><ChevronLeft className="h-5 w-5" /></button>
              <span className="text-sm font-medium text-ink/60 dark:text-ivory/60">{ANIO}</span>
              <button type="button" onClick={() => setMes((m) => Math.min(12, m + 1))} disabled={mes === 12} className="grid h-10 w-10 place-items-center rounded-full hover:bg-marian/5 disabled:opacity-30 dark:hover:bg-white/5" aria-label="Mes siguiente"><ChevronRight className="h-5 w-5" /></button>
            </div>
            <CalendarioMes mes={mes} dias={diasMes(mes)} hoy={hoy} />
            <div className="mt-5 flex flex-wrap gap-1.5">
              {MESES.map((m, i) => (
                <button key={m} type="button" onClick={() => setMes(i + 1)} aria-pressed={mes === i + 1}
                  className={`rounded-full px-2.5 py-1 text-xs capitalize ${mes === i + 1 ? "bg-gold text-night" : "bg-marian/5 text-marian hover:bg-marian/10 dark:bg-white/5 dark:text-ivory/75"}`}>
                  {m.slice(0, 3)}
                </button>
              ))}
            </div>
          </div>
          <div>
            <h2 className="font-display text-3xl font-semibold capitalize text-marian dark:text-ivory">{MESES[mes - 1]}: celebraciones</h2>
            <ul className="mt-4 divide-y divide-marian/10 dark:divide-white/10">
              {destacados.map((d) => (
                <li key={d.fecha}>
                  <Link href={`/dia/${d.fecha}`} className="group flex items-start gap-3 py-3">
                    <span className="w-9 pt-0.5 text-right font-display text-2xl font-bold leading-none text-gold tabular-nums">{Number(d.fecha.slice(8))}</span>
                    <PuntoLiturgico color={d.colorLiturgico} className="mt-2 h-2.5 w-2.5" />
                    <span className="flex-1">
                      <span className="block font-medium text-marian group-hover:text-gold dark:text-ivory">{d.celebracion ?? d.tiempoLiturgico}</span>
                      <span className="block text-xs text-ink/55 dark:text-ivory/55">{fechaLarga(d.fecha, false)} · {RANGO_TEXTO[d.rango]}{d.disponible ? " · contenido disponible" : ""}</span>
                      {d.nota && <span className="mt-1 block text-xs italic text-ink/45 dark:text-ivory/45">{d.nota}</span>}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
            {!diasMes(mes).some((d) => d.disponible) && (
              <p className="mt-6 rounded-2xl border border-dashed border-gold/40 bg-gold-light/10 p-4 text-sm text-ink/70 dark:text-ivory/70">
                Los contenidos diarios de {MESES[mes - 1]} se publicarán próximamente con la edición mensual de la revista.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
