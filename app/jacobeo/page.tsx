import type { Metadata } from "next";
import Image from "next/image";
import { ArrowRight, DoorOpen, Droplet, Footprints, Info, type LucideIcon } from "lucide-react";
import { getJacobeo } from "@/lib/content";
import { Concha, Cruz } from "@/components/marca";
import { Pasaporte } from "@/components/pasaporte";

export const metadata: Metadata = {
  title: "Peregrinos de la fe · Año Santo Jacobeo 2027",
  description: "Qué es el Año Santo Jacobeo, el apóstol Santiago, el Camino, sus símbolos y tu pasaporte espiritual digital.",
};

const ICONOS: Record<string, LucideIcon | ((p: { className?: string }) => React.ReactNode)> = {
  shell: Concha, footprints: Footprints, droplet: Droplet, "arrow-right": ArrowRight, cross: Cruz, "door-open": DoorOpen,
};

export default function Page() {
  const j = getJacobeo();
  return (
    <div className="animate-aparecer">
      <header className="relative overflow-hidden bg-marian text-ivory">
        <Image src="/images/jacobeo-camino.jpg" alt="" fill priority className="object-cover opacity-35" />
        <div className="absolute inset-0 bg-gradient-to-t from-marian via-marian/70 to-marian/20" />
        <div className="relative mx-auto max-w-4xl px-4 pb-14 pt-24 sm:px-6 sm:pt-32">
          <Concha className="h-12 w-14 text-gold-light" />
          <p className="etiqueta mt-4 text-gold-light">{j.subtitulo}</p>
          <h1 className="mt-2 font-display text-5xl font-bold leading-none sm:text-7xl">{j.titulo}</h1>
          <p className="mt-4 max-w-xl text-lg text-ivory/85">Vivir 2027 como un camino: escuchar la Palabra, convertir el corazón y servir.</p>
        </div>
      </header>

      <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        <p className="flex items-start gap-2 rounded-2xl border border-gold/40 bg-gold-light/10 p-4 text-sm text-ink/70 dark:text-ivory/70">
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {j.avisoEditorial}
        </p>

        <nav aria-label="En esta página" className="mt-8 flex flex-wrap gap-2 text-sm">
          {[...j.secciones.map((s) => [s.id, s.titulo]), ["simbolos", "Símbolos jacobeos"], ["etapas", "Etapas mensuales"], ["oracion", "Oración del peregrino"], ["pasaporte", "Pasaporte espiritual"]].map(([id, t]) => (
            <a key={id} href={`#${id}`} className="rounded-full bg-marian/5 px-3 py-1.5 text-marian hover:bg-gold/20 dark:bg-white/5 dark:text-ivory/80">{t}</a>
          ))}
        </nav>

        <div className="mt-10 space-y-12">
          {j.secciones.map((s) => (
            <section key={s.id} id={s.id} className="scroll-mt-24">
              <h2 className="font-display text-4xl font-semibold text-marian dark:text-ivory">{s.titulo}</h2>
              <div className="filete my-4 max-w-40" />
              <div className="space-y-4">{s.parrafos.map((p, i) => <p key={i} className="prosa-sagrada">{p}</p>)}</div>
            </section>
          ))}

          <section id="simbolos" className="scroll-mt-24">
            <h2 className="font-display text-4xl font-semibold text-marian dark:text-ivory">Símbolos jacobeos</h2>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {j.simbolos.map((s) => {
                const I = ICONOS[s.icono] ?? Concha;
                return (
                  <div key={s.nombre} className="tarjeta p-5">
                    <span className="grid h-12 w-12 place-items-center rounded-xl bg-marian text-gold-light"><I className="h-6 w-6" /></span>
                    <h3 className="mt-4 font-display text-xl font-semibold text-marian dark:text-ivory">{s.nombre}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-ink/70 dark:text-ivory/70">{s.texto}</p>
                  </div>
                );
              })}
            </div>
          </section>

          <section id="etapas" className="scroll-mt-24">
            <h2 className="font-display text-4xl font-semibold text-marian dark:text-ivory">Etapas espirituales mensuales</h2>
            <p className="mt-2 text-ink/65 dark:text-ivory/65">Cada mes, una etapa del camino interior.</p>
            <ol className="relative mt-8 space-y-6 border-l-2 border-gold/40 pl-6">
              {j.etapas.map((e) => (
                <li key={e.mes} className="relative">
                  <span className={`absolute -left-[33px] top-1 grid h-4 w-4 place-items-center rounded-full border-2 ${e.titulo ? "border-gold bg-gold" : "border-gold/50 bg-ivory dark:bg-night"}`} />
                  <p className="etiqueta">Etapa {e.mes} · {e.nombre}</p>
                  {e.titulo ? (
                    <div className="mt-1">
                      <p className="font-display text-2xl font-semibold text-marian dark:text-ivory">{e.titulo}</p>
                      {e.lema && <p className="font-display text-lg italic text-gold">{e.lema}</p>}
                      {e.texto && <p className="prosa-sagrada mt-2">{e.texto}</p>}
                      {e.fuente && <p className="mt-1 text-xs text-ink/45 dark:text-ivory/45">{e.fuente}</p>}
                    </div>
                  ) : (
                    <p className="mt-1 text-sm italic text-ink/45 dark:text-ivory/45">Próxima publicación</p>
                  )}
                </li>
              ))}
            </ol>
          </section>

          <section id="oracion" className="scroll-mt-24 rounded-3xl bg-marian p-8 text-center text-ivory">
            <Cruz className="mx-auto h-8 w-6 text-gold-light" />
            <h2 className="mt-3 font-display text-4xl font-semibold">{j.oracionPeregrino.titulo}</h2>
            {j.oracionPeregrino.texto ? (
              <p className="mx-auto mt-5 max-w-xl whitespace-pre-line font-scripture text-xl italic leading-relaxed text-ivory/90">{j.oracionPeregrino.texto}</p>
            ) : (
              <p className="mx-auto mt-4 max-w-md text-sm text-ivory/70">{j.oracionPeregrino.nota}</p>
            )}
          </section>

          <section id="pasaporte" className="scroll-mt-24">
            <h2 className="font-display text-4xl font-semibold text-marian dark:text-ivory">{j.pasaporte.titulo}</h2>
            <p className="mt-2 max-w-2xl text-ink/70 dark:text-ivory/70">{j.pasaporte.descripcion}</p>
            <div className="mt-6"><Pasaporte /></div>
            <p className="mt-4 flex items-start gap-2 text-sm text-ink/60 dark:text-ivory/60">
              <Info className="mt-0.5 h-4 w-4 shrink-0 text-gold" /> {j.pasaporte.aviso}
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
