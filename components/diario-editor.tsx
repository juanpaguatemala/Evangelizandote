"use client";

import { useEffect, useRef, useState } from "react";
import { Check, Lock, Trash2 } from "lucide-react";
import { acciones, useDatos, useMontado, type EntradaDiario } from "@/lib/store";

export const CAMPOS_DIARIO: { k: keyof Omit<EntradaDiario, "actualizado" | "proposito">; label: string; ph: string }[] = [
  { k: "dios", label: "¿Qué me dice Dios hoy?", ph: "Una palabra, una frase o una idea que tocó tu corazón…" },
  { k: "gracias", label: "¿Por qué doy gracias?", ph: "Personas, momentos, dones de este día…" },
  { k: "cambiar", label: "¿Qué necesito cambiar?", ph: "Una actitud, un hábito, una relación…" },
  { k: "intenciones", label: "Mis intenciones de oración", ph: "Por quién quiero orar hoy…" },
  { k: "notas", label: "Notas personales", ph: "Lo que quieras guardar…" },
];

const VACIA = { dios: "", gracias: "", cambiar: "", intenciones: "", notas: "", proposito: "" };

export function EditorDiario({ fecha, soloProposito = false }: { fecha: string; soloProposito?: boolean }) {
  const { diario } = useDatos();
  const montado = useMontado();
  const guardada = diario[fecha];
  const [valores, setValores] = useState(VACIA);
  const [estado, setEstado] = useState<"" | "guardando" | "guardado">("");
  const cargado = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const pendiente = useRef<Partial<typeof VACIA>>({});

  useEffect(() => {
    if (!montado || cargado.current) return;
    cargado.current = true;
     
    setValores({ ...VACIA, ...(guardada ?? {}) });
  }, [montado, guardada]);

  // Si otra instancia (p. ej. el propósito en otra sección) cambia la entrada, sincronizar
  useEffect(() => {
    if (!cargado.current || !guardada) return;
     
    setValores((v) => ({ ...v, ...guardada, ...pendiente.current }));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [guardada?.actualizado]);

  // Guardar lo pendiente si el usuario sale de la página antes del autoguardado
  useEffect(() => () => {
    clearTimeout(timer.current);
    if (Object.keys(pendiente.current).length) acciones.guardarDiario(fecha, pendiente.current);
  }, [fecha]);

  const cambiar = (k: keyof typeof VACIA, v: string) => {
    setValores((prev) => ({ ...prev, [k]: v }));
    pendiente.current[k] = v;
    setEstado("guardando");
    clearTimeout(timer.current);
    timer.current = setTimeout(() => {
      acciones.guardarDiario(fecha, pendiente.current);
      pendiente.current = {};
      setEstado("guardado");
      setTimeout(() => setEstado(""), 1500);
    }, 600);
  };

  const area = "w-full resize-y rounded-xl border border-marian/15 bg-white px-4 py-3 font-scripture text-[1.05rem] leading-relaxed text-ink placeholder:text-ink/35 focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 dark:border-white/15 dark:bg-night dark:text-ivory dark:placeholder:text-ivory/30";

  if (soloProposito) {
    return (
      <div>
        <label htmlFor={`proposito-${fecha}`} className="etiqueta">Mi propósito para hoy</label>
        <input
          id={`proposito-${fecha}`}
          className={`${area} mt-2`}
          placeholder="Escribe un compromiso concreto para este día…"
          value={valores.proposito}
          onChange={(e) => cambiar("proposito", e.target.value)}
          disabled={!montado}
        />
        <Indicador estado={estado} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {CAMPOS_DIARIO.map((c) => (
        <div key={c.k}>
          <label htmlFor={`${c.k}-${fecha}`} className="block font-display text-lg font-semibold text-marian dark:text-ivory">{c.label}</label>
          <textarea
            id={`${c.k}-${fecha}`}
            rows={c.k === "notas" ? 4 : 3}
            className={`${area} mt-2`}
            placeholder={c.ph}
            value={valores[c.k]}
            onChange={(e) => cambiar(c.k, e.target.value)}
            disabled={!montado}
          />
        </div>
      ))}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="inline-flex items-center gap-1.5 text-xs text-ink/55 dark:text-ivory/55">
          <Lock className="h-3.5 w-3.5" /> Se guarda solo en este dispositivo.
        </p>
        <div className="flex items-center gap-3">
          <Indicador estado={estado} />
          {guardada && (
            <button
              type="button"
              onClick={() => {
                if (confirm("¿Eliminar lo escrito en el diario de este día? No se puede deshacer.")) {
                  acciones.borrarDiario(fecha);
                  setValores(VACIA);
                }
              }}
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs text-lit-rojo hover:bg-lit-rojo/10"
            >
              <Trash2 className="h-3.5 w-3.5" /> Borrar este día
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Indicador({ estado }: { estado: string }) {
  return (
    <span className="inline-flex h-5 items-center gap-1 text-xs text-ink/55 dark:text-ivory/55" aria-live="polite">
      {estado === "guardando" && "Guardando…"}
      {estado === "guardado" && (<><Check className="h-3.5 w-3.5 text-lit-verde" /> Guardado</>)}
    </span>
  );
}
