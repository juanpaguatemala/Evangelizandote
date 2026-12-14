"use client";

import { MESES, diasDelMes, ANIO } from "@/lib/fechas";
import { useDatos, useMontado } from "@/lib/store";
import { Concha } from "./marca";

export function Pasaporte() {
  const { encuentros, nombre } = useDatos();
  const montado = useMontado();
  const total = montado ? Object.keys(encuentros).filter((f) => f.startsWith(String(ANIO))).length : 0;
  return (
    <div className="overflow-hidden rounded-3xl border-2 border-gold/50 bg-[#f6efdc] text-marian shadow-xl dark:bg-[#1a2a40] dark:text-ivory">
      <div className="flex items-center justify-between gap-4 border-b border-gold/40 bg-marian px-6 py-5 text-ivory">
        <div>
          <p className="etiqueta text-gold-light">Pasaporte espiritual · {ANIO}</p>
          <p className="font-display text-2xl font-bold">{montado && nombre ? nombre : "Peregrino de la fe"}</p>
        </div>
        <div className="text-right">
          <p className="font-display text-4xl font-bold leading-none text-gold-light tabular-nums">{total}</p>
          <p className="text-[0.65rem] uppercase tracking-widest text-ivory/70">sellos</p>
        </div>
      </div>
      <div className="grid gap-x-6 gap-y-5 p-6 sm:grid-cols-2 lg:grid-cols-3">
        {MESES.map((m, i) => {
          const dias = diasDelMes(ANIO, i + 1);
          const sellos = montado ? dias.filter((d) => encuentros[d]).length : 0;
          return (
            <div key={m}>
              <div className="mb-2 flex items-baseline justify-between">
                <span className="font-display text-lg font-semibold capitalize">{m}</span>
                <span className="text-xs tabular-nums opacity-60">{sellos}/{dias.length}</span>
              </div>
              <div className="grid grid-cols-8 gap-1" aria-label={`${sellos} sellos en ${m}`}>
                {dias.map((d) => {
                  const ok = montado && Boolean(encuentros[d]);
                  return (
                    <span key={d} title={`${Number(d.slice(8))} de ${m}${ok ? " · sellado" : ""}`}
                      className={`grid aspect-square place-items-center rounded-full ${ok ? "bg-lit-rojo/90 text-[#f6efdc]" : "border border-dashed border-marian/20 dark:border-white/20"}`}>
                      {ok && <Concha className="h-2.5 w-2.5" />}
                    </span>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
