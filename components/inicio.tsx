"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import {
  ArrowRight, BookOpen, ChevronLeft, ChevronRight, Church, GraduationCap, HandHeart, NotebookPen, Sparkles, Sunrise, Route, Library,
} from "lucide-react";
import type { DiaResumen, PortadaMes } from "@/types/contenido";
import { ANIO, FIN, INICIO, MESES, fechaLarga, hoyGuatemala, msHastaInicio, sumarDias } from "@/lib/fechas";
import { useDatos, useMontado } from "@/lib/store";
import { CalendarioMes } from "./calendario-mes";
import { ColorLiturgico, Concha, RANGO_TEXTO } from "./marca";
import { AnilloProgreso } from "./progreso";
import { BotonInstalar } from "./pwa";

function useHoy() {
  const [hoy, setHoy] = useState<string | null>(null);
  useEffect(() => {
    const p = new URLSearchParams(window.location.search).get("hoy");
    const calcular = () => setHoy(p && /^\d{4}-\d{2}-\d{2}$/.test(p) ? p : hoyGuatemala());
    calcular();
    const t = setInterval(calcular, 60_000);
    return () => clearInterval(t);
  }, []);
  return hoy;
}

function CuentaRegresiva() {
  const [ms, setMs] = useState<number | null>(null);
  useEffect(() => {
    const tick = () => setMs(msHastaInicio());
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, []);
  const v = Math.max(0, ms ?? 0);
  const partes = [
    [Math.floor(v / 86400000), "días"],
    [Math.floor(v / 3600000) % 24, "horas"],
    [Math.floor(v / 60000) % 60, "minutos"],
    [Math.floor(v / 1000) % 60, "segundos"],
  ] as const;
  return (
    <div className="grid grid-cols-4 gap-2 sm:gap-3" role="timer" aria-label="Cuenta regresiva para el 1 de enero de 2027">
      {partes.map(([n, l]) => (
        <div key={l} className="rounded-2xl border border-gold/30 bg-white/10 px-2 py-3 text-center backdrop-blur">
          <div className="font-display text-3xl font-bold tabular-nums text-ivory sm:text-5xl">{ms === null ? "—" : String(n).padStart(2, "0")}</div>
          <div className="mt-1 text-[0.62rem] font-semibold uppercase tracking-[0.18em] text-gold-light">{l}</div>
        </div>
      ))}
    </div>
  );
}

const SECCIONES = [
  { id: "palabra", titulo: "La Palabra de Dios", sub: "Lecturas y Evangelio", icon: BookOpen },
  { id: "santoral", titulo: "Santoral del día", sub: "El santo que nos acompaña", icon: Church },
  { id: "meditacion", titulo: "Meditación diaria", sub: "Reflexión del Evangelio", icon: Sunrise },
  { id: "formacion", titulo: "Conociendo nuestra fe", sub: "Formación católica", icon: GraduationCap },
  { id: "encuentro", titulo: "Mi encuentro con Dios", sub: "Ejercicio y oración", icon: HandHeart },
  { id: "diario", titulo: "Diario espiritual", sub: "Escribe lo que Dios te dice", icon: NotebookPen },
];

export function Inicio({ resumenes, retoProverbios, portadas }: { resumenes: DiaResumen[]; retoProverbios: { id: string; total: number }; portadas: Record<number, PortadaMes> }) {
  const hoy = useHoy();
  const montado = useMontado();
  const datos = useDatos();

  if (!hoy) {
    return <div className="mx-auto h-[70vh] max-w-6xl animate-pulse px-4 py-10"><div className="h-full rounded-3xl bg-marian/5 dark:bg-white/5" /></div>;
  }

  const antes = hoy < INICIO;
  const despues = hoy > FIN;
  const foco = antes ? INICIO : despues ? FIN : hoy;
  const dia = resumenes.find((d) => d.fecha === foco)!;
  const mes = Number(foco.slice(5, 7));
  const diasMes = resumenes.filter((d) => Number(d.fecha.slice(5, 7)) === mes);
  const publicados = resumenes.filter((d) => d.disponible);
  const hechos = montado ? publicados.filter((d) => datos.encuentros[d.fecha]).length : 0;
  const retoHechos = montado ? Object.keys(datos.retos[retoProverbios.id] ?? {}).length : 0;
  const portada = portadas[mes] ?? portadas[1];
  const anterior = foco > INICIO ? sumarDias(foco, -1) : null;
  const siguiente = foco < FIN ? sumarDias(foco, 1) : null;

  return (
    <div className="animate-aparecer">
      {/* Portada */}
      <section className="relative overflow-hidden bg-marian text-ivory">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(230,202,140,0.25),transparent_55%),linear-gradient(160deg,#0b2850_0%,#173f70_55%,#0b2850_100%)]" />
        <Concha className="pointer-events-none absolute -right-10 -top-10 h-64 w-64 text-gold/10" />
        <div className="relative mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-[1.15fr_0.85fr] md:py-16">
          <div className="flex flex-col justify-center">
            <p className="etiqueta text-gold-light">
              {antes ? "Muy pronto · Año Santo Jubilar Jacobeo" : despues ? "Gracias por caminar con nosotros" : `Día ${dia.diaDelAnio} de 365`}
            </p>
            {antes ? (
              <>
                <h1 className="mt-3 font-display text-4xl font-bold leading-[1.05] sm:text-6xl">365 días<br />caminando con Cristo</h1>
                <p className="mt-4 max-w-md text-ivory/80">El 1 de enero de 2027 comienza el camino. Mientras tanto, ya puedes explorar los contenidos de enero.</p>
                <div className="mt-6 max-w-md"><CuentaRegresiva /></div>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link href={`/dia/${INICIO}`} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-night hover:bg-gold-light">
                    Explorar el 1 de enero <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link href="/calendario" className="inline-flex items-center gap-2 rounded-full border border-ivory/30 px-5 py-2.5 text-sm font-medium hover:bg-white/10">
                    Ver calendario
                  </Link>
                </div>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm text-ivory/75">{fechaLarga(foco)}</p>
                <h1 className="mt-2 font-display text-4xl font-bold leading-[1.05] sm:text-6xl">{dia.celebracion ?? dia.tiempoLiturgico}</h1>
                <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ivory/80">
                  <span>{dia.tiempoLiturgico}</span>
                  <ColorLiturgico color={dia.colorLiturgico} />
                  <span>{RANGO_TEXTO[dia.rango]}</span>
                </div>
                {dia.tituloMeditacion && (
                  <blockquote className="mt-6 border-l-2 border-gold pl-4 font-display text-2xl italic leading-snug text-gold-light sm:text-3xl">
                    «{dia.tituloMeditacion}»
                  </blockquote>
                )}
                {dia.disponible ? (
                  <div className="mt-7 flex flex-wrap gap-3">
                    <Link href={`/dia/${foco}`} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-night hover:bg-gold-light">
                      Comenzar el día <ArrowRight className="h-4 w-4" />
                    </Link>
                    {dia.evangelio && (
                      <Link href={`/dia/${foco}#palabra`} className="inline-flex items-center gap-2 rounded-full border border-ivory/30 px-5 py-2.5 text-sm font-medium hover:bg-white/10">
                        Evangelio · {dia.evangelio}
                      </Link>
                    )}
                  </div>
                ) : (
                  <p className="mt-6 rounded-2xl border border-gold/30 bg-white/5 p-4 text-sm text-ivory/85">
                    El contenido de este día se publicará próximamente.
                  </p>
                )}
              </>
            )}
          </div>
          <div className="relative mx-auto w-full max-w-sm">
            <div className="absolute -inset-3 rounded-[2rem] border border-gold/30" />
            <div className="relative overflow-hidden rounded-[1.6rem] shadow-2xl">
              {portada && <Image src={portada.imagen} alt={portada.alt} width={portada.ancho} height={portada.alto} priority className="h-auto w-full" />}
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-night/90 via-night/40 to-transparent p-5 pt-16">
                <p className="etiqueta capitalize text-gold-light">{MESES[(portadas[mes] ? mes : 1) - 1]} {ANIO}</p>
                <p className="font-display text-xl font-semibold">{portada?.lema}</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        {/* Navegación del día */}
        {!antes && (
          <div className="-mt-6 relative z-10 flex items-center justify-between gap-2 rounded-2xl border border-marian/10 bg-white p-2 shadow-lg dark:border-white/10 dark:bg-night-2">
            {anterior ? (
              <Link href={`/dia/${anterior}`} className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5"><ChevronLeft className="h-4 w-4" />Día anterior</Link>
            ) : <span />}
            <span className="hidden text-xs uppercase tracking-widest text-ink/50 sm:block dark:text-ivory/50">{dia.ciclo}</span>
            {siguiente ? (
              <Link href={`/dia/${siguiente}`} className="inline-flex items-center gap-1 rounded-xl px-3 py-2 text-sm text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5">Día siguiente<ChevronRight className="h-4 w-4" /></Link>
            ) : <span />}
          </div>
        )}

        <div className="mt-10 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          {/* Secciones */}
          <section aria-labelledby="secciones-titulo">
            <h2 id="secciones-titulo" className="font-display text-3xl font-semibold text-marian dark:text-ivory">
              {antes ? "Así será cada día" : "Tu camino de hoy"}
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-2">
              {SECCIONES.map((s) => (
                <Link
                  key={s.id}
                  href={`/dia/${foco}#${s.id}`}
                  className="tarjeta group flex items-center gap-4 p-4 transition hover:-translate-y-0.5 hover:border-gold/40"
                >
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-marian/5 text-marian group-hover:bg-gold/15 dark:bg-white/5 dark:text-gold-light">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display text-lg font-semibold leading-tight text-marian dark:text-ivory">{s.titulo}</span>
                    <span className="block text-xs text-ink/55 dark:text-ivory/55">{s.sub}</span>
                  </span>
                  <ChevronRight className="ml-auto h-4 w-4 text-gold opacity-0 transition group-hover:opacity-100" />
                </Link>
              ))}
            </div>

            {/* Proverbios */}
            <Link href="/proverbios" className="mt-6 block overflow-hidden rounded-2xl bg-gradient-to-br from-marian to-marian-2 p-6 text-ivory shadow-lg transition hover:shadow-xl">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="etiqueta text-gold-light">Proverbios Challenge</p>
                  <p className="mt-1 font-display text-2xl font-semibold">31 capítulos, 31 días de sabiduría</p>
                  <p className="mt-2 text-sm text-ivory/75">
                    {mes === 1 && !antes ? `Hoy: Proverbios ${Number(foco.slice(8))}` : "Un capítulo cada día de enero"}
                  </p>
                </div>
                <AnilloProgreso valor={retoHechos} total={retoProverbios.total} claro />
              </div>
            </Link>
          </section>

          {/* Columna lateral */}
          <aside className="space-y-6">
            <div className="tarjeta p-5">
              <div className="flex items-center justify-between">
                <div>
                  <p className="etiqueta">Progreso espiritual</p>
                  <p className="mt-1 font-display text-xl font-semibold text-marian dark:text-ivory">{hechos} de {publicados.length} encuentros</p>
                  <p className="text-xs text-ink/55 dark:text-ivory/55">Días publicados en los que completaste «Mi encuentro con Dios»</p>
                </div>
                <AnilloProgreso valor={hechos} total={publicados.length || 1} />
              </div>
              <Link href="/mi-camino" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-marian hover:text-gold dark:text-gold-light">Ver mi camino <ArrowRight className="h-4 w-4" /></Link>
            </div>
            <div className="tarjeta p-5">
              <CalendarioMes mes={mes} dias={diasMes} hoy={hoy} seleccionado={antes ? undefined : foco} />
              <Link href="/calendario" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-marian hover:text-gold dark:text-gold-light">Calendario litúrgico {ANIO} <ArrowRight className="h-4 w-4" /></Link>
            </div>
          </aside>
        </div>

        {/* Destacados */}
        <section className="mt-12 grid gap-4 md:grid-cols-3">
          <Link href="/jacobeo" className="tarjeta group relative overflow-hidden p-0">
            <Image src="/images/jacobeo-camino.jpg" alt="Dos peregrinos caminan juntos por un sendero al atardecer" width={672} height={623} className="h-44 w-full object-cover transition duration-500 group-hover:scale-105" />
            <div className="p-5">
              <p className="etiqueta inline-flex items-center gap-1.5"><Route className="h-3.5 w-3.5" /> Año Santo Jacobeo</p>
              <p className="mt-1 font-display text-xl font-semibold text-marian dark:text-ivory">Peregrinos de la fe</p>
              <p className="mt-1 text-sm text-ink/60 dark:text-ivory/60">Historia, símbolos y tu pasaporte espiritual.</p>
            </div>
          </Link>
          <Link href="/revista" className="tarjeta group flex gap-4 p-5">
            <Image src="/images/portada-tomo-01-enero-sm.jpg" alt="Portada de la revista EvangelizAndo 2027, Tomo I, Enero" width={540} height={720} className="h-36 w-auto rounded-lg shadow-md transition group-hover:-rotate-1" />
            <div>
              <p className="etiqueta inline-flex items-center gap-1.5"><Library className="h-3.5 w-3.5" /> Revista</p>
              <p className="mt-1 font-display text-xl font-semibold text-marian dark:text-ivory">Tomo I · Enero</p>
              <p className="mt-1 text-sm text-ink/60 dark:text-ivory/60">Lee o descarga la edición mensual en PDF.</p>
            </div>
          </Link>
          <div className="tarjeta flex flex-col justify-between gap-4 p-5">
            <div>
              <p className="etiqueta inline-flex items-center gap-1.5"><Sparkles className="h-3.5 w-3.5" /> Siempre contigo</p>
              <p className="mt-1 font-display text-xl font-semibold text-marian dark:text-ivory">Instala la aplicación</p>
              <p className="mt-1 text-sm text-ink/60 dark:text-ivory/60">Funciona en Android, iPhone y computadora, también sin conexión.</p>
            </div>
            <BotonInstalar />
          </div>
        </section>
      </div>
    </div>
  );
}
