import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  BookOpen, CalendarClock, ChevronLeft, ChevronRight, Church, GraduationCap, HandHeart, NotebookPen, Sunrise, Feather,
} from "lucide-react";
import { getDia, getDiaCalendario, getReto } from "@/lib/content";
import { FIN, INICIO, enRango, esFechaValida, fechaCorta, fechaLarga, sumarDias, todasLasFechas, diaDelAnio } from "@/lib/fechas";
import { ColorLiturgico, Cruz, RANGO_TEXTO } from "@/components/marca";
import { BarraCompartir, BotonFavorito, Lecturas, MarcaEncuentro } from "@/components/dia-interactivo";
import { EditorDiario } from "@/components/diario-editor";
import { ControlesLectura } from "@/components/ajustes";

export const dynamicParams = false;

export function generateStaticParams() {
  return todasLasFechas().map((fecha) => ({ fecha }));
}

export async function generateMetadata({ params }: { params: Promise<{ fecha: string }> }): Promise<Metadata> {
  const { fecha } = await params;
  const dia = getDia(fecha);
  const cal = getDiaCalendario(fecha);
  const titulo = `${fechaCorta(fecha)} · ${dia?.celebracion ?? cal?.celebracion ?? cal?.tiempoLiturgico ?? ""}`;
  const ev = dia?.palabra.lecturas.find((l) => l.tipo === "evangelio");
  const descripcion = dia
    ? `${dia.meditacion.titulo ? `«${dia.meditacion.titulo}». ` : ""}Evangelio: ${ev?.cita ?? ""}. Lecturas, meditación, formación y oración del día.`
    : "Contenido de próxima publicación.";
  return {
    title: titulo,
    description: descripcion,
    alternates: { canonical: `/dia/${fecha}` },
    openGraph: { title: `${titulo} · EvangelizAndo 2027`, description: descripcion, url: `/dia/${fecha}` },
  };
}

function Seccion({ id, icono: Icono, etiqueta, titulo, children, accion }: {
  id: string; icono: React.ElementType; etiqueta: string; titulo: string; children: React.ReactNode; accion?: React.ReactNode;
}) {
  return (
    <section id={id} aria-labelledby={`${id}-t`} className="tarjeta scroll-mt-24 p-5 sm:p-8">
      <div className="mb-5 flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-xl bg-marian/5 text-gold dark:bg-white/5"><Icono className="h-5 w-5" /></span>
          <div>
            <p className="etiqueta">{etiqueta}</p>
            <h2 id={`${id}-t`} className="font-display text-2xl font-semibold leading-tight text-marian dark:text-ivory">{titulo}</h2>
          </div>
        </div>
        {accion}
      </div>
      {children}
    </section>
  );
}

function Parrafos({ texto, className = "" }: { texto: string; className?: string }) {
  return <>{texto.split(/\n{2,}/).map((p, i) => <p key={i} className={className}>{p}</p>)}</>;
}

function Pendiente({ children }: { children: React.ReactNode }) {
  return <p className="rounded-xl border border-dashed border-gold/40 bg-gold-light/10 px-4 py-3 text-sm italic text-ink/65 dark:text-ivory/65">{children}</p>;
}

export default async function DiaPage({ params }: { params: Promise<{ fecha: string }> }) {
  const { fecha } = await params;
  if (!esFechaValida(fecha) || !enRango(fecha)) notFound();
  const dia = getDia(fecha);
  const cal = getDiaCalendario(fecha)!;
  const anterior = fecha > INICIO ? sumarDias(fecha, -1) : null;
  const siguiente = fecha < FIN ? sumarDias(fecha, 1) : null;
  const ruta = `/dia/${fecha}`;
  const reto = dia?.proverbios ? getReto(dia.proverbios.reto) : null;
  const itemReto = reto?.items.find((i) => i.dia === dia?.proverbios?.dia);

  const celebracion = dia?.celebracion ?? cal.celebracion ?? cal.tiempoLiturgico;
  const color = dia?.colorLiturgico ?? cal.colorLiturgico;
  const rango = dia?.rango ?? cal.rango;

  const navegacion = (
    <div className="flex items-center justify-between gap-2" data-accesorio>
      {anterior ? (
        <Link href={`/dia/${anterior}`} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5" rel="prev">
          <ChevronLeft className="h-4 w-4" /> {fechaCorta(anterior)}
        </Link>
      ) : <span />}
      {siguiente ? (
        <Link href={`/dia/${siguiente}`} className="inline-flex items-center gap-1 rounded-full px-3 py-2 text-sm text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5" rel="next">
          {fechaCorta(siguiente)} <ChevronRight className="h-4 w-4" />
        </Link>
      ) : <span />}
    </div>
  );

  return (
    <div className="animate-aparecer">
      <header className="relative overflow-hidden bg-marian text-ivory">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(230,202,140,0.22),transparent_60%)]" />
        <div className="relative mx-auto max-w-3xl px-4 py-10 sm:px-6 sm:py-14">
          <p className="etiqueta text-gold-light">Día {diaDelAnio(fecha)} de 365 · {cal.ciclo}</p>
          <p className="mt-3 text-sm text-ivory/75">{fechaLarga(fecha)}</p>
          <h1 className="mt-1 font-display text-4xl font-bold leading-tight sm:text-5xl">{celebracion}</h1>
          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-ivory/80">
            <span>{dia?.tiempoLiturgico ?? cal.tiempoLiturgico}</span>
            <ColorLiturgico color={color} />
            <span>{RANGO_TEXTO[rango]}</span>
          </div>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 sm:px-6">
        <div className="-mt-5 relative z-10 rounded-2xl border border-marian/10 bg-white p-2 shadow-lg dark:border-white/10 dark:bg-night-2">{navegacion}</div>

        {!dia ? (
          <div className="tarjeta mt-8 p-8 text-center sm:p-12">
            <CalendarClock className="mx-auto h-10 w-10 text-gold" />
            <h2 className="mt-4 font-display text-3xl font-semibold text-marian dark:text-ivory">Próxima publicación</h2>
            <p className="mx-auto mt-3 max-w-md text-ink/70 dark:text-ivory/70">
              Las lecturas, la meditación y los ejercicios de este día se publicarán junto con la edición mensual de la revista.
            </p>
            {cal.nota && <p className="mx-auto mt-4 max-w-md text-xs text-ink/50 dark:text-ivory/50">{cal.nota}</p>}
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link href="/calendario" className="rounded-full bg-marian px-5 py-2.5 text-sm font-medium text-ivory dark:bg-gold dark:text-night">Ver el calendario</Link>
              <Link href={`/dia/${INICIO}`} className="rounded-full border border-marian/20 px-5 py-2.5 text-sm font-medium text-marian dark:border-white/20 dark:text-ivory">Ir a enero</Link>
            </div>
          </div>
        ) : (
          <>
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <ControlesLectura />
              <BarraCompartir ruta={ruta} titulo={`EvangelizAndo 2027 · ${fechaLarga(fecha, false)}`} texto={dia.meditacion.titulo ? `«${dia.meditacion.titulo}»` : celebracion} />
            </div>

            <nav aria-label="Secciones del día" className="sticky top-16 z-30 -mx-4 mt-4 overflow-x-auto border-y border-marian/10 bg-ivory/90 px-4 py-2 backdrop-blur dark:border-white/10 dark:bg-night/90" data-accesorio>
              <ul className="flex gap-1 text-xs font-medium">
                {[["palabra", "Palabra"], ["santoral", "Santoral"], ["meditacion", "Meditación"], ["formacion", "Formación"], ["encuentro", "Encuentro"], ["proverbios", "Proverbios"], ["diario", "Diario"]].map(([id, n]) => (
                  <li key={id}><a href={`#${id}`} className="block whitespace-nowrap rounded-full px-3 py-1.5 text-marian hover:bg-marian/5 dark:text-ivory/80 dark:hover:bg-white/5">{n}</a></li>
                ))}
              </ul>
            </nav>

            <div className="mt-6 space-y-6">
              <Seccion id="palabra" icono={BookOpen} etiqueta="La Palabra de Dios" titulo="Lecturas del día">
                <Lecturas lecturas={dia.palabra.lecturas} fecha={fecha} traduccion={dia.palabra.traduccion} />
                <p className="mt-4 rounded-xl bg-marian/5 px-4 py-3 text-xs leading-relaxed text-ink/60 dark:bg-white/5 dark:text-ivory/55">{dia.palabra.nota}</p>
              </Seccion>

              <Seccion id="santoral" icono={Church} etiqueta="Santoral del día" titulo={dia.santoral.nombre}>
                <div className="grid gap-5 sm:grid-cols-[8rem_1fr]">
                  <div className="grid aspect-[3/4] w-32 place-items-center overflow-hidden rounded-xl bg-gradient-to-b from-marian to-marian-2 text-gold-light shadow-inner">
                    {dia.santoral.imagen
                      // eslint-disable-next-line @next/next/no-img-element
                      ? <img src={dia.santoral.imagen} alt={dia.santoral.nombre} className="h-full w-full object-cover" />
                      : <Cruz className="h-12 w-9 opacity-70" />}
                  </div>
                  <div className="space-y-4">
                    {dia.santoral.biografia ? <Parrafos texto={dia.santoral.biografia} className="prosa-sagrada" /> : <Pendiente>La biografía, las enseñanzas y la virtud para imitar se publicarán próximamente.</Pendiente>}
                    {dia.santoral.ensenanzas && (<div><p className="etiqueta">Enseñanzas</p><p className="prosa-sagrada mt-1">{dia.santoral.ensenanzas}</p></div>)}
                    {dia.santoral.virtud && (<div><p className="etiqueta">Virtud para imitar</p><p className="mt-1 font-display text-xl font-semibold text-marian dark:text-gold-light">{dia.santoral.virtud}</p></div>)}
                  </div>
                </div>
              </Seccion>

              <Seccion
                id="meditacion" icono={Sunrise} etiqueta="Meditación diaria" titulo={dia.meditacion.titulo ?? "Meditación del Evangelio"}
                accion={<BotonFavorito compacto item={{ id: `meditacion:${fecha}`, tipo: "meditacion", fecha, titulo: dia.meditacion.titulo ?? "Meditación", texto: dia.meditacion.texto, ruta: `${ruta}#meditacion` }} />}
              >
                <Parrafos texto={dia.meditacion.texto} className="prosa-sagrada first-letter:float-left first-letter:mr-2 first-letter:font-display first-letter:text-6xl first-letter:font-bold first-letter:leading-[0.8] first-letter:text-gold" />
                {dia.meditacion.aplicacion && (<div className="mt-5"><p className="etiqueta">Para la vida cotidiana</p><p className="prosa-sagrada mt-1">{dia.meditacion.aplicacion}</p></div>)}
                {dia.meditacion.frase && <blockquote className="mt-6 border-l-2 border-gold pl-4 font-display text-2xl italic text-marian dark:text-gold-light">«{dia.meditacion.frase}»</blockquote>}
              </Seccion>

              <Seccion
                id="formacion" icono={GraduationCap} etiqueta={`Conociendo nuestra fe · ${dia.formacion.tema}`} titulo={dia.formacion.titulo}
                accion={<BotonFavorito compacto item={{ id: `formacion:${fecha}`, tipo: "formacion", fecha, titulo: dia.formacion.titulo, texto: dia.formacion.introduccion, ruta: `${ruta}#formacion` }} />}
              >
                <p className="font-display text-xl italic leading-snug text-marian/90 dark:text-gold-light/90">{dia.formacion.introduccion}</p>
                <div className="filete my-5" />
                <Parrafos texto={dia.formacion.texto} className="prosa-sagrada" />
              </Seccion>

              <Seccion id="encuentro" icono={HandHeart} etiqueta="Mi encuentro con Dios" titulo="Ejercicio, oración y propósito">
                <div className="space-y-6">
                  <div>
                    <p className="etiqueta">Ejercicio espiritual</p>
                    <p className="prosa-sagrada mt-1">{dia.encuentro.ejercicio}</p>
                  </div>
                  <div className="rounded-2xl bg-marian/5 p-5 dark:bg-white/5">
                    <p className="etiqueta">Para reflexionar</p>
                    <p className="mt-1 font-display text-2xl italic leading-snug text-marian dark:text-ivory">{dia.encuentro.pregunta}</p>
                  </div>
                  <EditorDiario fecha={fecha} soloProposito />
                  <div>
                    <div className="flex items-center justify-between">
                      <p className="etiqueta">Oremos</p>
                      <BotonFavorito compacto item={{ id: `oracion:${fecha}`, tipo: "oracion", fecha, titulo: "Oración del día", texto: dia.encuentro.oracion, ruta: `${ruta}#encuentro` }} />
                    </div>
                    <p className="prosa-sagrada mt-1 italic">{dia.encuentro.oracion}</p>
                  </div>
                  <MarcaEncuentro fecha={fecha} titulo={celebracion} />
                </div>
              </Seccion>

              {itemReto && reto && (
                <Seccion id="proverbios" icono={Feather} etiqueta={`${reto.titulo} · Día ${itemReto.dia}`} titulo={itemReto.titulo}>
                  <p className="font-sans text-sm font-medium text-gold">{reto.libro} {itemReto.capitulo} · Versículos clave: {itemReto.citasClave.replace(/^Prov\s*/, "")}</p>
                  <p className="prosa-sagrada mt-3">{itemReto.analisis}</p>
                  <div className="mt-4 rounded-2xl border border-gold/30 bg-gold-light/10 p-4">
                    <p className="etiqueta">Desafío del día</p>
                    <p className="mt-1 font-display text-xl font-semibold text-marian dark:text-ivory">{itemReto.desafio}</p>
                  </div>
                  <Link href={`/proverbios/${itemReto.dia}`} className="mt-5 inline-flex items-center gap-2 rounded-full bg-marian px-5 py-2.5 text-sm font-medium text-ivory hover:bg-marian-2 dark:bg-gold dark:text-night">
                    Leer Proverbios {itemReto.capitulo} completo <ChevronRight className="h-4 w-4" />
                  </Link>
                </Seccion>
              )}

              <Seccion id="diario" icono={NotebookPen} etiqueta="Diario espiritual" titulo="Lo que Dios me dice hoy">
                <EditorDiario fecha={fecha} />
              </Seccion>
            </div>

            <div className="tarjeta mt-6 p-2">{navegacion}</div>
          </>
        )}
      </div>
    </div>
  );
}
