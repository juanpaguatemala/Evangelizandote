"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Copy, Heart, Link2, MessageCircle, Share2, X } from "lucide-react";
import type { Lectura } from "@/types/contenido";
import { acciones, type Favorito, useDatos, useMontado } from "@/lib/store";

const NOMBRE_TIPO: Record<string, string> = {
  primera: "Primera lectura",
  salmo: "Salmo",
  segunda: "Segunda lectura",
  evangelio: "Evangelio",
  alternativa: "Lectura alternativa",
};

function urlAbsoluta(ruta: string) {
  return typeof window === "undefined" ? ruta : new URL(ruta, window.location.origin).toString();
}

async function copiar(texto: string) {
  try {
    await navigator.clipboard.writeText(texto);
    return true;
  } catch {
    const t = document.createElement("textarea");
    t.value = texto;
    document.body.appendChild(t);
    t.select();
    const ok = document.execCommand("copy");
    t.remove();
    return ok;
  }
}

function useAviso() {
  const [aviso, setAviso] = useState<string | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const mostrar = (m: string) => {
    setAviso(m);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(null), 2200);
  };
  const nodo = aviso ? (
    <div role="status" className="fixed inset-x-0 bottom-24 z-50 mx-auto w-fit rounded-full bg-night px-4 py-2 text-sm text-ivory shadow-xl animate-aparecer lg:bottom-8">
      {aviso}
    </div>
  ) : null;
  return { mostrar, nodo };
}

export function BarraCompartir({ ruta, titulo, texto }: { ruta: string; titulo: string; texto: string }) {
  const { mostrar, nodo } = useAviso();
  const [nativo, setNativo] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- capacidad del navegador, solo en el cliente
  useEffect(() => setNativo(typeof navigator !== "undefined" && "share" in navigator), []);
  const url = () => urlAbsoluta(ruta);
  const clase = "inline-flex h-9 items-center gap-1.5 rounded-full border border-marian/15 bg-white/70 px-3 text-xs font-medium text-marian hover:border-gold/50 dark:border-white/15 dark:bg-white/5 dark:text-ivory";
  return (
    <div className="flex flex-wrap items-center gap-2" data-accesorio>
      <a
        className={clase}
        target="_blank"
        rel="noopener noreferrer"
        href={`https://wa.me/?text=${encodeURIComponent(`${titulo}\n${texto}\n\n${ruta}`)}`}
        onClick={(e) => { e.currentTarget.href = `https://wa.me/?text=${encodeURIComponent(`${titulo}\n${texto}\n\n${url()}`)}`; }}
      >
        <MessageCircle className="h-4 w-4 text-[#25D366]" /> WhatsApp
      </a>
      <button type="button" className={clase} onClick={async () => mostrar((await copiar(url())) ? "Enlace copiado" : "No se pudo copiar")}>
        <Link2 className="h-4 w-4" /> Copiar enlace
      </button>
      {nativo && (
        <button type="button" className={clase} onClick={() => navigator.share({ title: titulo, text: texto, url: url() }).catch(() => {})}>
          <Share2 className="h-4 w-4" /> Compartir
        </button>
      )}
      {nodo}
    </div>
  );
}

export function BotonFavorito({ item, compacto = false }: { item: Omit<Favorito, "guardado">; compacto?: boolean }) {
  const { favoritos } = useDatos();
  const montado = useMontado();
  const activo = montado && favoritos.some((f) => f.id === item.id);
  return (
    <button
      type="button"
      onClick={() => acciones.alternarFavorito(item)}
      aria-pressed={activo}
      className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-xs font-medium transition ${activo ? "bg-lit-rojo/10 text-lit-rojo" : "text-marian/70 hover:bg-marian/5 dark:text-ivory/70 dark:hover:bg-white/5"}`}
      data-accesorio
    >
      <Heart className={`h-4 w-4 ${activo ? "fill-current" : ""}`} />
      {!compacto && (activo ? "En favoritos" : "Guardar")}
      {compacto && <span className="sr-only">{activo ? "Quitar de favoritos" : "Guardar en favoritos"}</span>}
    </button>
  );
}

export function Lecturas({ lecturas, fecha, traduccion }: { lecturas: Lectura[]; fecha: string; traduccion: string }) {
  const [activa, setActiva] = useState(0);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const { mostrar, nodo } = useAviso();
  const l = lecturas[activa];
  const alternativas = lecturas.filter((x) => x.tipo === "alternativa").length;

  const seleccionados = useMemo(
    () => l.versiculos.filter((v) => sel.has(`${activa}:${v.cap},${v.vers}`)),
    [sel, l, activa],
  );
  const textoSel = () => {
    const vs = seleccionados;
    const libroAbr = l.cita.replace(/\s\d.*$/, "");
    const ref = vs.length
      ? `${libroAbr} ${vs[0].cap},${vs.map((v) => v.vers).join(".")}`
      : l.cita;
    return `«${vs.map((v) => v.texto).join(" ")}» (${ref}, Torres Amat)`;
  };
  const alternar = (k: string) => setSel((s) => { const n = new Set(s); if (n.has(k)) n.delete(k); else n.add(k); return n; });

  return (
    <div>
      <div role="tablist" aria-label="Lecturas del día" className="-mx-1 flex gap-1 overflow-x-auto pb-2" data-accesorio>
        {lecturas.map((x, i) => (
          <button
            key={i}
            role="tab"
            type="button"
            aria-selected={i === activa}
            aria-controls={`lectura-${i}`}
            id={`tab-lectura-${i}`}
            onClick={() => { setActiva(i); setSel(new Set()); }}
            className={`shrink-0 rounded-full px-3.5 py-2 text-xs font-semibold transition ${i === activa ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "bg-marian/5 text-marian hover:bg-marian/10 dark:bg-white/5 dark:text-ivory/80"}`}
          >
            {x.tipo === "alternativa" && alternativas > 1 ? `Alternativa · ${x.cita}` : NOMBRE_TIPO[x.tipo]}
          </button>
        ))}
      </div>

      <article id={`lectura-${activa}`} role="tabpanel" aria-labelledby={`tab-lectura-${activa}`} className="mt-4">
        <header className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
          <div>
            <p className="etiqueta">{NOMBRE_TIPO[l.tipo]}</p>
            <h3 className="font-display text-3xl font-semibold text-marian dark:text-ivory">{l.cita}</h3>
          </div>
          <BotonFavorito
            compacto
            item={{ id: `lectura:${fecha}:${l.cita}`, tipo: "versiculo", fecha, titulo: `${NOMBRE_TIPO[l.tipo]} · ${l.cita}`, texto: l.versiculos.slice(0, 3).map((v) => v.texto).join(" ") + (l.versiculos.length > 3 ? " …" : ""), referencia: l.cita, ruta: `/dia/${fecha}#palabra` }}
          />
        </header>
        {l.versiculos.length === 0 ? (
          <p className="rounded-xl bg-marian/5 p-4 text-sm dark:bg-white/5">El texto de esta lectura no viene en la revista. Búscalo en tu Biblia: <b>{l.cita}</b>.</p>
        ) : (
          <div className="prosa-sagrada" lang="es">
            {l.versiculos.map((v, i) => {
              const k = `${activa}:${v.cap},${v.vers}`;
              const nuevoCap = i > 0 && v.cap !== l.versiculos[i - 1].cap;
              const marcado = sel.has(k);
              return (
                <span key={k}>
                  {i > 0 && l.versiculos[i - 1].vers + 1 !== v.vers && !nuevoCap && <span className="mx-1 text-gold" aria-hidden>…</span>}
                  <span
                    role="button"
                    tabIndex={0}
                    aria-pressed={marcado}
                    aria-label={`Versículo ${v.cap},${v.vers}. Tocar para seleccionar`}
                    onClick={() => alternar(k)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); alternar(k); } }}
                    className={`cursor-pointer rounded-sm transition-colors ${marcado ? "bg-gold-light/50 underline decoration-gold decoration-2 underline-offset-4 dark:bg-gold/30" : "hover:bg-gold-light/20"}`}
                  >
                    <sup className="verso-num">{nuevoCap || i === 0 ? `${v.cap},${v.vers}` : v.vers}</sup>
                    {v.texto}{" "}
                  </span>
                </span>
              );
            })}
          </div>
        )}
        {l.tipo === "evangelio" && <p className="mt-4 font-scripture italic text-ink/70 dark:text-ivory/70">Palabra del Señor.</p>}
        <p className="mt-6 text-xs text-ink/50 dark:text-ivory/45" data-accesorio>
          Toca los versículos para seleccionarlos y copiarlos. Traducción: {traduccion}.
        </p>
      </article>

      {seleccionados.length > 0 && (
        <div className="fixed inset-x-3 bottom-20 z-40 mx-auto flex max-w-md items-center gap-2 rounded-2xl bg-night p-2 pl-4 text-ivory shadow-2xl animate-aparecer lg:bottom-6">
          <span className="text-sm">{seleccionados.length} {seleccionados.length === 1 ? "versículo" : "versículos"}</span>
          <button type="button" className="ml-auto inline-flex items-center gap-1.5 rounded-xl bg-gold px-3 py-2 text-xs font-semibold text-night" onClick={async () => { mostrar((await copiar(textoSel())) ? "Versículos copiados" : "No se pudo copiar"); setSel(new Set()); }}>
            <Copy className="h-4 w-4" /> Copiar
          </button>
          <a
            className="inline-flex items-center gap-1.5 rounded-xl bg-white/10 px-3 py-2 text-xs font-semibold"
            target="_blank"
            rel="noopener noreferrer"
            href={`https://wa.me/?text=${encodeURIComponent(textoSel())}`}
          >
            <MessageCircle className="h-4 w-4" /> Enviar
          </a>
          <button type="button" aria-label="Quitar selección" className="grid h-8 w-8 place-items-center rounded-xl hover:bg-white/10" onClick={() => setSel(new Set())}>
            <X className="h-4 w-4" />
          </button>
        </div>
      )}
      {nodo}
    </div>
  );
}

export function MarcaEncuentro({ fecha, titulo }: { fecha: string; titulo: string }) {
  const { encuentros } = useDatos();
  const montado = useMontado();
  const hecho = montado && Boolean(encuentros[fecha]);
  return (
    <label className={`flex cursor-pointer items-center gap-4 rounded-2xl border-2 p-4 transition ${hecho ? "border-lit-verde/40 bg-lit-verde/5" : "border-dashed border-gold/50 hover:bg-gold-light/10"}`}>
      <input type="checkbox" className="peer sr-only" checked={hecho} onChange={() => acciones.alternarEncuentro(fecha, titulo)} />
      <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 transition peer-focus-visible:ring-2 peer-focus-visible:ring-gold ${hecho ? "border-lit-verde bg-lit-verde text-white" : "border-gold"}`}>
        {hecho && <Check className="h-5 w-5" strokeWidth={3} />}
      </span>
      <span>
        <span className="block font-display text-lg font-semibold text-marian dark:text-ivory">{hecho ? "Encuentro realizado" : "Marcar como realizado"}</span>
        <span className="block text-xs text-ink/55 dark:text-ivory/55">{hecho ? "Recibiste un sello en tu pasaporte espiritual." : "Cuando hayas hecho el ejercicio y la oración."}</span>
      </span>
    </label>
  );
}

export function MarcaReto({ reto, dia, fecha, titulo }: { reto: string; dia: number; fecha: string; titulo: string }) {
  const { retos } = useDatos();
  const montado = useMontado();
  const hecho = montado && Boolean(retos[reto]?.[String(dia)]);
  return (
    <button
      type="button"
      onClick={() => acciones.alternarReto(reto, dia, fecha, titulo)}
      aria-pressed={hecho}
      className={`inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm font-semibold transition ${hecho ? "bg-lit-verde text-white" : "bg-gold text-night hover:bg-gold-light"}`}
    >
      <Check className="h-4 w-4" strokeWidth={3} />
      {hecho ? "Capítulo completado" : "Marcar como completado"}
    </button>
  );
}
