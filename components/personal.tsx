"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import {
  AlertTriangle, BookOpen, Download, FileJson, FileText, Heart, HandHeart, NotebookPen, Trash2, Trophy, Upload, ShieldCheck,
} from "lucide-react";
import type { DiaResumen } from "@/types/contenido";
import { ANIO, MESES, fechaLarga, hoyGuatemala, INICIO, FIN } from "@/lib/fechas";
import { acciones, descargar, exportarRespaldo, useDatos, useMontado, type Datos } from "@/lib/store";
import { CAMPOS_DIARIO } from "./diario-editor";
import { AnilloProgreso, BarraProgreso } from "./progreso";
import { ControlesLectura } from "./ajustes";

function Vacio({ icono: I, titulo, texto, enlace }: { icono: React.ElementType; titulo: string; texto: string; enlace?: React.ReactNode }) {
  return (
    <div className="tarjeta p-10 text-center">
      <I className="mx-auto h-10 w-10 text-gold" />
      <p className="mt-4 font-display text-2xl font-semibold text-marian dark:text-ivory">{titulo}</p>
      <p className="mx-auto mt-2 max-w-sm text-sm text-ink/60 dark:text-ivory/60">{texto}</p>
      {enlace && <div className="mt-5">{enlace}</div>}
    </div>
  );
}

function hoyEnRango() {
  const h = hoyGuatemala();
  return h < INICIO ? INICIO : h > FIN ? FIN : h;
}

function diarioComoTexto(d: Datos) {
  const fechas = Object.keys(d.diario).sort();
  const lineas = [`MI DIARIO ESPIRITUAL · EvangelizAndo ${ANIO}`, `Exportado el ${new Date().toLocaleString("es-GT")}`, ""];
  for (const f of fechas) {
    const e = d.diario[f];
    lineas.push("════════════════════════════════", fechaLarga(f), "");
    if (e.proposito) lineas.push("Mi propósito:", e.proposito, "");
    for (const c of CAMPOS_DIARIO) if (e[c.k]) lineas.push(c.label, e[c.k], "");
  }
  return lineas.join("\n");
}

export function ListaDiario() {
  const datos = useDatos();
  const montado = useMontado();
  if (!montado) return <div className="h-40 animate-pulse rounded-2xl bg-marian/5 dark:bg-white/5" />;
  const fechas = Object.keys(datos.diario).sort().reverse();
  return (
    <div>
      <div className="flex flex-wrap items-center gap-2">
        <Link href={`/dia/${hoyEnRango()}#diario`} className="inline-flex items-center gap-2 rounded-full bg-marian px-5 py-2.5 text-sm font-medium text-ivory hover:bg-marian-2 dark:bg-gold dark:text-night">
          <NotebookPen className="h-4 w-4" /> Escribir hoy
        </Link>
        {fechas.length > 0 && (
          <>
            <button type="button" onClick={() => descargar(diarioComoTexto(datos), `mi-diario-espiritual-${ANIO}.txt`)} className="inline-flex items-center gap-2 rounded-full border border-marian/20 px-4 py-2.5 text-sm text-marian hover:bg-marian/5 dark:border-white/20 dark:text-ivory">
              <FileText className="h-4 w-4" /> Exportar como texto
            </button>
            <button type="button" onClick={() => { if (confirm("¿Eliminar TODAS las entradas del diario? No se puede deshacer.")) for (const f of fechas) acciones.borrarDiario(f); }} className="inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm text-lit-rojo hover:bg-lit-rojo/10">
              <Trash2 className="h-4 w-4" /> Borrar todo el diario
            </button>
          </>
        )}
      </div>
      <div className="mt-8 space-y-4">
        {fechas.length === 0 ? (
          <Vacio icono={NotebookPen} titulo="Tu diario está en blanco" texto="Cada día puedes escribir lo que Dios te dice, por qué das gracias y tus intenciones de oración." />
        ) : fechas.map((f) => {
          const e = datos.diario[f];
          return (
            <article key={f} className="tarjeta p-5 sm:p-6">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-display text-2xl font-semibold text-marian dark:text-ivory">{fechaLarga(f)}</h2>
                <Link href={`/dia/${f}#diario`} className="text-sm text-marian underline-offset-4 hover:underline dark:text-gold-light">Editar</Link>
              </div>
              <dl className="mt-3 space-y-3">
                {e.proposito && (<div><dt className="etiqueta">Mi propósito</dt><dd className="prosa-sagrada">{e.proposito}</dd></div>)}
                {CAMPOS_DIARIO.filter((c) => e[c.k]).map((c) => (
                  <div key={c.k}><dt className="etiqueta">{c.label}</dt><dd className="prosa-sagrada whitespace-pre-line">{e[c.k]}</dd></div>
                ))}
              </dl>
            </article>
          );
        })}
      </div>
    </div>
  );
}

const ICONO_FAV = { meditacion: BookOpen, versiculo: BookOpen, formacion: BookOpen, proverbio: BookOpen, oracion: HandHeart };
const NOMBRE_FAV = { meditacion: "Meditación", versiculo: "Palabra de Dios", formacion: "Formación", proverbio: "Proverbios", oracion: "Oración" };

export function ListaFavoritos() {
  const { favoritos } = useDatos();
  const montado = useMontado();
  const [filtro, setFiltro] = useState<string>("todos");
  if (!montado) return <div className="h-40 animate-pulse rounded-2xl bg-marian/5 dark:bg-white/5" />;
  if (favoritos.length === 0) {
    return <Vacio icono={Heart} titulo="Aún no tienes favoritos" texto="Toca el corazón en una meditación, una lectura o una oración para guardarla aquí." enlace={<Link href={`/dia/${hoyEnRango()}`} className="text-sm font-medium text-marian underline dark:text-gold-light">Ir al día de hoy</Link>} />;
  }
  const tipos = Array.from(new Set(favoritos.map((f) => f.tipo)));
  const lista = favoritos.filter((f) => filtro === "todos" || f.tipo === filtro);
  return (
    <div>
      <div className="flex flex-wrap gap-2">
        {["todos", ...tipos].map((t) => (
          <button key={t} type="button" onClick={() => setFiltro(t)} aria-pressed={filtro === t} className={`rounded-full px-3 py-1.5 text-xs font-medium ${filtro === t ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "bg-marian/5 text-marian dark:bg-white/5 dark:text-ivory/80"}`}>
            {t === "todos" ? `Todos (${favoritos.length})` : NOMBRE_FAV[t as keyof typeof NOMBRE_FAV]}
          </button>
        ))}
      </div>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2">
        {lista.map((f) => {
          const I = ICONO_FAV[f.tipo] ?? BookOpen;
          return (
            <li key={f.id} className="tarjeta flex flex-col p-5">
              <p className="etiqueta inline-flex items-center gap-1.5"><I className="h-3.5 w-3.5" /> {NOMBRE_FAV[f.tipo]} · {fechaLarga(f.fecha, false)}</p>
              <h2 className="mt-2 font-display text-xl font-semibold text-marian dark:text-ivory">{f.titulo}</h2>
              <p className="prosa-sagrada mt-2 line-clamp-5 text-base">{f.texto}</p>
              <div className="mt-auto flex items-center justify-between pt-4">
                <Link href={f.ruta} className="text-sm font-medium text-marian underline-offset-4 hover:underline dark:text-gold-light">Abrir</Link>
                <button type="button" onClick={() => acciones.alternarFavorito(f)} className="inline-flex items-center gap-1 text-xs text-lit-rojo hover:underline">
                  <Trash2 className="h-3.5 w-3.5" /> Quitar
                </button>
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

const ICONO_ACT = { encuentro: HandHeart, reto: Trophy, diario: NotebookPen, favorito: Heart, lectura: BookOpen };

export function MiCamino({ resumenes, retos }: { resumenes: DiaResumen[]; retos: { id: string; titulo: string; total: number }[] }) {
  const datos = useDatos();
  const montado = useMontado();
  const archivo = useRef<HTMLInputElement>(null);
  const [mensaje, setMensaje] = useState<{ ok: boolean; texto: string } | null>(null);
  const publicados = resumenes.filter((d) => d.disponible);
  const hechosAnio = montado ? resumenes.filter((d) => datos.encuentros[d.fecha]).length : 0;

  return (
    <div className="space-y-10">
      <section className="grid gap-4 sm:grid-cols-3">
        <div className="tarjeta flex items-center gap-4 p-5">
          <AnilloProgreso valor={hechosAnio} total={365} tam={72} />
          <div><p className="etiqueta">Progreso anual</p><p className="font-display text-2xl font-semibold text-marian dark:text-ivory">{hechosAnio} de 365</p><p className="text-xs text-ink/55 dark:text-ivory/55">encuentros con Dios</p></div>
        </div>
        <div className="tarjeta flex items-center gap-4 p-5">
          <AnilloProgreso valor={hechosAnio} total={publicados.length || 1} tam={72} />
          <div><p className="etiqueta">Días publicados</p><p className="font-display text-2xl font-semibold text-marian dark:text-ivory">{hechosAnio} de {publicados.length}</p><p className="text-xs text-ink/55 dark:text-ivory/55">del contenido disponible</p></div>
        </div>
        <div className="tarjeta p-5">
          <p className="etiqueta">Tu actividad</p>
          <ul className="mt-2 space-y-1 text-sm text-ink/75 dark:text-ivory/75">
            <li><b className="tabular-nums">{montado ? Object.keys(datos.diario).length : 0}</b> días en el diario</li>
            <li><b className="tabular-nums">{montado ? datos.favoritos.length : 0}</b> favoritos</li>
            <li><b className="tabular-nums">{montado ? Object.values(datos.retos).reduce((n, r) => n + Object.keys(r).length, 0) : 0}</b> capítulos de retos</li>
          </ul>
        </div>
      </section>

      <section>
        <h2 className="font-display text-3xl font-semibold text-marian dark:text-ivory">Progreso mensual</h2>
        <div className="mt-5 grid gap-x-8 gap-y-4 sm:grid-cols-2">
          {MESES.map((m, i) => {
            const dias = resumenes.filter((d) => Number(d.fecha.slice(5, 7)) === i + 1);
            const hechos = montado ? dias.filter((d) => datos.encuentros[d.fecha]).length : 0;
            return <BarraProgreso key={m} valor={hechos} total={dias.length} etiqueta={m.charAt(0).toUpperCase() + m.slice(1)} />;
          })}
        </div>
        {retos.map((r) => (
          <div key={r.id} className="mt-6"><BarraProgreso valor={montado ? Object.keys(datos.retos[r.id] ?? {}).length : 0} total={r.total} etiqueta={r.titulo} /></div>
        ))}
      </section>

      <section>
        <h2 className="font-display text-3xl font-semibold text-marian dark:text-ivory">Historial de actividades</h2>
        {montado && datos.historial.length > 0 ? (
          <ol className="mt-4 divide-y divide-marian/10 dark:divide-white/10">
            {datos.historial.slice(0, 40).map((a) => {
              const I = ICONO_ACT[a.tipo] ?? BookOpen;
              return (
                <li key={a.ts + a.tipo} className="flex items-center gap-3 py-3 text-sm">
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-marian/5 text-gold dark:bg-white/5"><I className="h-4 w-4" /></span>
                  <span className="flex-1 text-ink/80 dark:text-ivory/80">{a.texto} <Link href={`/dia/${a.fecha}`} className="text-ink/50 underline-offset-2 hover:underline dark:text-ivory/50">· {fechaLarga(a.fecha, false)}</Link></span>
                  <time className="text-xs text-ink/45 dark:text-ivory/45" dateTime={a.ts}>{new Date(a.ts).toLocaleDateString("es-GT", { day: "numeric", month: "short" })}</time>
                </li>
              );
            })}
          </ol>
        ) : (
          <p className="mt-3 text-sm text-ink/55 dark:text-ivory/55">Aquí aparecerán tus encuentros, capítulos completados, entradas del diario y favoritos.</p>
        )}
      </section>

      <section className="tarjeta p-6">
        <h2 className="font-display text-3xl font-semibold text-marian dark:text-ivory">Preferencias</h2>
        <div className="mt-4 space-y-5">
          <div>
            <label htmlFor="nombre" className="etiqueta">Tu nombre (para el pasaporte y los reconocimientos)</label>
            <input id="nombre" value={montado ? datos.nombre : ""} onChange={(e) => acciones.nombre(e.target.value)} placeholder="Opcional" className="mt-2 w-full max-w-sm rounded-full border border-marian/15 bg-white px-4 py-2.5 text-sm focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30 dark:border-white/15 dark:bg-night" />
          </div>
          <div>
            <p className="etiqueta mb-2">Tema</p>
            <div className="inline-flex rounded-full border border-marian/15 p-1 dark:border-white/15" role="group" aria-label="Tema">
              {(["sistema", "claro", "oscuro"] as const).map((t) => (
                <button key={t} type="button" onClick={() => acciones.ajustes({ tema: t })} aria-pressed={montado && datos.ajustes.tema === t}
                  className={`rounded-full px-4 py-1.5 text-sm capitalize ${montado && datos.ajustes.tema === t ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "text-marian dark:text-ivory/80"}`}>
                  {t === "sistema" ? "Automático" : t}
                </button>
              ))}
            </div>
          </div>
          <div><p className="etiqueta mb-2">Tamaño de letra y modo lectura</p><ControlesLectura /></div>
        </div>
      </section>

      <section className="tarjeta p-6" aria-labelledby="privacidad-t">
        <div className="flex items-center gap-2"><ShieldCheck className="h-5 w-5 text-lit-verde" /><h2 id="privacidad-t" className="font-display text-3xl font-semibold text-marian dark:text-ivory">Tus datos y tu privacidad</h2></div>
        <p className="mt-3 text-sm leading-relaxed text-ink/70 dark:text-ivory/70">
          Tu diario, tus favoritos y tu progreso se guardan únicamente en este navegador. No se envían a ningún servidor ni a servicios externos, y no necesitas registrarte.
        </p>
        <p className="mt-3 flex items-start gap-2 rounded-xl bg-[#fff4e0] p-3 text-sm text-[#7a4a00] dark:bg-[#3a2a10] dark:text-[#f0c98a]">
          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0" />
          Si borras los datos de navegación, usas el modo incógnito o cambias de teléfono, perderás tu progreso. Haz un respaldo de vez en cuando.
        </p>
        <div className="mt-5 flex flex-wrap gap-2">
          <button type="button" onClick={() => exportarRespaldo(datos)} className="inline-flex items-center gap-2 rounded-full bg-marian px-5 py-2.5 text-sm font-medium text-ivory hover:bg-marian-2 dark:bg-gold dark:text-night">
            <Download className="h-4 w-4" /> Descargar respaldo
          </button>
          <button type="button" onClick={() => archivo.current?.click()} className="inline-flex items-center gap-2 rounded-full border border-marian/20 px-5 py-2.5 text-sm text-marian hover:bg-marian/5 dark:border-white/20 dark:text-ivory">
            <Upload className="h-4 w-4" /> Importar respaldo
          </button>
          <input ref={archivo} type="file" accept="application/json,.json" className="hidden" onChange={async (e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            if (!confirm("Importar un respaldo reemplaza los datos actuales de este dispositivo. ¿Continuar?")) { e.target.value = ""; return; }
            const r = acciones.importar(await f.text());
            setMensaje({ ok: r.ok, texto: r.mensaje });
            e.target.value = "";
          }} />
          <button type="button" onClick={() => descargar(diarioComoTexto(datos), `mi-diario-espiritual-${ANIO}.txt`)} className="inline-flex items-center gap-2 rounded-full border border-marian/20 px-5 py-2.5 text-sm text-marian hover:bg-marian/5 dark:border-white/20 dark:text-ivory">
            <FileJson className="h-4 w-4" /> Exportar diario (texto)
          </button>
          <button type="button" onClick={() => { if (confirm("¿Borrar TODOS tus datos de este dispositivo (diario, favoritos y progreso)? No se puede deshacer.")) { acciones.borrarTodo(); setMensaje({ ok: true, texto: "Se borraron todos los datos de este dispositivo." }); } }} className="inline-flex items-center gap-2 rounded-full px-5 py-2.5 text-sm text-lit-rojo hover:bg-lit-rojo/10">
            <Trash2 className="h-4 w-4" /> Borrar todos mis datos
          </button>
        </div>
        {mensaje && <p role="status" className={`mt-3 text-sm ${mensaje.ok ? "text-lit-verde" : "text-lit-rojo"}`}>{mensaje.texto}</p>}
      </section>
    </div>
  );
}
