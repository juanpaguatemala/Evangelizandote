import Link from "next/link";
import { ArrowLeft, ChevronLeft, ChevronRight, Feather } from "lucide-react";
import type { LibroBiblico, Reto } from "@/types/contenido";
import { fechaLarga } from "@/lib/fechas";
import { CuadriculaReto } from "./reto";
import { rutaReto } from "@/lib/retos";
import { BarraCompartir, MarcaReto } from "./dia-interactivo";
import { ControlesLectura } from "./ajustes";

export function VistaReto({ reto }: { reto: Reto }) {
  const ligero = {
    id: reto.id, slug: reto.slug, titulo: reto.titulo, lema: reto.lema, reconocimiento: reto.reconocimiento, libro: reto.libro, versoReconocimiento: reto.versoReconocimiento,
    items: reto.items.map((i) => ({ dia: i.dia, fecha: i.fecha, titulo: i.titulo, referencia: i.referencia })),
  };
  return (
    <div className="animate-aparecer">
      <header className="relative overflow-hidden bg-marian text-ivory">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_bottom_right,rgba(230,202,140,0.25),transparent_60%)]" />
        <div className="relative mx-auto max-w-4xl px-4 py-12 sm:px-6 sm:py-16">
          <p className="etiqueta text-gold-light">Reto bíblico · {reto.libro}</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-none sm:text-6xl">{reto.titulo}</h1>
          <p className="mt-3 font-display text-2xl italic text-gold-light">{reto.lema}</p>
          <p className="mt-4 max-w-xl text-ivory/80">{reto.descripcion}</p>
        </div>
      </header>
      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <CuadriculaReto reto={ligero} />
        <section className="mt-12">
          <h2 className="font-display text-3xl font-semibold text-marian dark:text-ivory">Los {reto.items.length} días</h2>
          <ol className="mt-5 divide-y divide-marian/10 dark:divide-white/10">
            {reto.items.map((i) => (
              <li key={i.dia}>
                <Link href={`${rutaReto(reto)}/${i.dia}`} className="group flex items-center gap-4 py-3">
                  <span className="w-10 font-display text-2xl font-bold text-gold tabular-nums">{String(i.dia).padStart(2, "0")}</span>
                  <span className="flex-1">
                    <span className="block font-display text-lg font-semibold text-marian group-hover:text-gold dark:text-ivory">{i.titulo}</span>
                    <span className="block text-xs text-ink/55 dark:text-ivory/55">{i.referencia} · {fechaLarga(i.fecha, false)}</span>
                  </span>
                  <ChevronRight className="h-4 w-4 text-gold" />
                </Link>
              </li>
            ))}
          </ol>
          <p className="mt-6 text-xs text-ink/55 dark:text-ivory/50">Texto bíblico: {reto.traduccion}</p>
        </section>
      </div>
    </div>
  );
}

export function VistaDiaReto({ reto, dia, libro }: { reto: Reto; dia: number; libro: LibroBiblico | null }) {
  const it = reto.items.find((i) => i.dia === dia)!;
  const base = rutaReto(reto);
  const versos = libro?.capitulos[String(it.capitulo)] ?? null;
  const ant = reto.items.find((i) => i.dia === dia - 1);
  const sig = reto.items.find((i) => i.dia === dia + 1);
  return (
    <div className="animate-aparecer">
      <header className="bg-marian text-ivory">
        <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <Link href={base} className="inline-flex items-center gap-1 text-sm text-gold-light hover:underline" data-accesorio><ArrowLeft className="h-4 w-4" /> {reto.titulo}</Link>
          <p className="etiqueta mt-5 text-gold-light">Día {String(dia).padStart(2, "0")} · {fechaLarga(it.fecha, false)}</p>
          <h1 className="mt-2 font-display text-4xl font-bold leading-tight sm:text-5xl">{it.titulo}</h1>
          <p className="mt-2 text-ivory/80">{it.referencia} · Versículos clave: {it.citasClave.replace(/^Prov\s*/, "")}</p>
        </div>
      </header>
      <div className="mx-auto max-w-3xl space-y-6 px-4 py-8 sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <ControlesLectura />
          <BarraCompartir ruta={`${base}/${dia}`} titulo={`${reto.titulo} · Día ${dia}`} texto={`${it.referencia}: ${it.titulo}`} />
        </div>

        <section className="tarjeta p-5 sm:p-8" aria-labelledby="analisis-t">
          <p className="etiqueta">Análisis del capítulo</p>
          <h2 id="analisis-t" className="sr-only">Análisis del capítulo</h2>
          <p className="prosa-sagrada mt-2">{it.analisis}</p>
          {it.contexto && (<><p className="etiqueta mt-5">Contexto</p><p className="prosa-sagrada mt-1">{it.contexto}</p></>)}
          {it.ensenanza && (<><p className="etiqueta mt-5">Enseñanza principal</p><p className="prosa-sagrada mt-1">{it.ensenanza}</p></>)}
          {it.aplicacion && (<><p className="etiqueta mt-5">Aplicación práctica</p><p className="prosa-sagrada mt-1">{it.aplicacion}</p></>)}
          <div className="mt-6 rounded-2xl border border-gold/40 bg-gold-light/15 p-5">
            <p className="etiqueta">Desafío del día</p>
            <p className="mt-1 font-display text-2xl font-semibold leading-snug text-marian dark:text-ivory">{it.desafio}</p>
          </div>
          <div className="mt-6"><MarcaReto reto={reto.id} dia={dia} fecha={it.fecha} titulo={`${it.referencia} · ${it.titulo}`} /></div>
        </section>

        <section className="tarjeta p-5 sm:p-8" aria-labelledby="texto-t">
          <div className="flex items-center gap-3">
            <Feather className="h-5 w-5 text-gold" />
            <h2 id="texto-t" className="font-display text-3xl font-semibold text-marian dark:text-ivory">{reto.libro} {it.capitulo}</h2>
          </div>
          {versos ? (
            <>
              <div className="prosa-sagrada mt-5" lang="es">
                {Object.entries(versos).map(([v, t]) => (
                  <span key={v} id={`v${v}`}><sup className="verso-num">{v}</sup>{t} </span>
                ))}
              </div>
              <p className="mt-6 text-xs leading-relaxed text-ink/50 dark:text-ivory/45">
                {libro?.traduccion}, {libro?.edicion}. Ortografía histórica y numeración de la Vulgata. Licencia {libro?.licencia}.
              </p>
            </>
          ) : (
            <p className="mt-4 rounded-xl bg-marian/5 p-4 text-sm dark:bg-white/5">Lee el capítulo {it.capitulo} en tu Biblia.</p>
          )}
        </section>

        <div className="flex items-center justify-between" data-accesorio>
          {ant ? <Link href={`${base}/${ant.dia}`} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-marian hover:bg-marian/5 dark:text-ivory"><ChevronLeft className="h-4 w-4" />Día {ant.dia}</Link> : <span />}
          <Link href={`/dia/${it.fecha}`} className="text-sm text-marian underline-offset-4 hover:underline dark:text-gold-light">Ver la liturgia del {fechaLarga(it.fecha, false).replace(/^\w+ /, "")}</Link>
          {sig ? <Link href={`${base}/${sig.dia}`} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-marian hover:bg-marian/5 dark:text-ivory">Día {sig.dia}<ChevronRight className="h-4 w-4" /></Link> : <span />}
        </div>
      </div>
    </div>
  );
}
