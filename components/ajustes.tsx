"use client";

import { useEffect } from "react";
import { BookOpenText, Minus, Moon, Plus, Sun, SunMoon } from "lucide-react";
import { acciones, useDatos, useMontado } from "@/lib/store";

/** Script que se ejecuta antes de pintar para evitar el parpadeo del tema. */
export const SCRIPT_TEMA = `(function(){try{var d=JSON.parse(localStorage.getItem('evangelizando-2027:v1')||'{}').ajustes||{};var t=d.tema||'sistema';var o=t==='oscuro'||(t==='sistema'&&matchMedia('(prefers-color-scheme: dark)').matches);var r=document.documentElement;if(o)r.classList.add('dark');if(d.tamano)r.style.setProperty('--escala',d.tamano);if(d.lectura)r.classList.add('modo-lectura');}catch(e){}})();`;

export function AplicarAjustes() {
  const { ajustes } = useDatos();
  const montado = useMontado();
  useEffect(() => {
    if (!montado) return;
    const r = document.documentElement;
    const media = matchMedia("(prefers-color-scheme: dark)");
    const aplicar = () => {
      const oscuro = ajustes.tema === "oscuro" || (ajustes.tema === "sistema" && media.matches);
      r.classList.toggle("dark", oscuro);
      document.querySelector('meta[name="theme-color"]')?.setAttribute("content", oscuro ? "#071a33" : "#0b2850");
    };
    aplicar();
    r.style.setProperty("--escala", String(ajustes.tamano));
    r.classList.toggle("modo-lectura", ajustes.lectura);
    media.addEventListener("change", aplicar);
    return () => media.removeEventListener("change", aplicar);
  }, [ajustes, montado]);
  return null;
}

export function SelectorTema() {
  const { ajustes } = useDatos();
  const montado = useMontado();
  const orden = ["sistema", "claro", "oscuro"] as const;
  const siguiente = orden[(orden.indexOf(ajustes.tema) + 1) % 3];
  const Icono = ajustes.tema === "oscuro" ? Moon : ajustes.tema === "claro" ? Sun : SunMoon;
  const nombre = { sistema: "automático", claro: "claro", oscuro: "oscuro" }[ajustes.tema];
  return (
    <button
      type="button"
      onClick={() => acciones.ajustes({ tema: siguiente })}
      className="grid h-10 w-10 place-items-center rounded-full text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5"
      aria-label={`Tema ${montado ? nombre : ""}. Cambiar tema`}
      title={`Tema ${nombre}`}
    >
      <Icono className="h-5 w-5" />
    </button>
  );
}

export function ControlesLectura() {
  const { ajustes } = useDatos();
  const cambiar = (delta: number) =>
    acciones.ajustes({ tamano: Math.min(1.4, Math.max(0.9, Math.round((ajustes.tamano + delta) * 100) / 100)) });
  return (
    <div className="inline-flex items-center gap-1 rounded-full border border-marian/15 bg-white/70 p-1 text-marian dark:border-white/15 dark:bg-white/5 dark:text-ivory" role="group" aria-label="Lectura">
      <button type="button" onClick={() => cambiar(-0.05)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-marian/5 dark:hover:bg-white/10" aria-label="Reducir tamaño de letra">
        <Minus className="h-4 w-4" />
      </button>
      <span className="w-10 text-center text-xs tabular-nums" aria-live="polite">{Math.round(ajustes.tamano * 100)}%</span>
      <button type="button" onClick={() => cambiar(0.05)} className="grid h-8 w-8 place-items-center rounded-full hover:bg-marian/5 dark:hover:bg-white/10" aria-label="Aumentar tamaño de letra">
        <Plus className="h-4 w-4" />
      </button>
      <span className="mx-1 h-5 w-px bg-marian/15 dark:bg-white/15" />
      <button
        type="button"
        onClick={() => acciones.ajustes({ lectura: !ajustes.lectura })}
        aria-pressed={ajustes.lectura}
        className={`inline-flex h-8 items-center gap-1.5 rounded-full px-3 text-xs font-medium ${ajustes.lectura ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "hover:bg-marian/5 dark:hover:bg-white/10"}`}
      >
        <BookOpenText className="h-4 w-4" />
        Modo lectura
      </button>
    </div>
  );
}
