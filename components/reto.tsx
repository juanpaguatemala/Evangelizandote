"use client";

import Link from "next/link";
import { useState } from "react";
import { Award, Check, Download, Lock } from "lucide-react";
import type { Reto } from "@/types/contenido";
import { acciones, descargar, useDatos, useMontado } from "@/lib/store";
import { BarraProgreso } from "./progreso";
import { rutaReto } from "@/lib/retos";

type RetoLigero = Pick<Reto, "id" | "slug" | "titulo" | "lema" | "reconocimiento" | "libro" | "versoReconocimiento"> & {
  items: { dia: number; fecha: string; titulo: string; referencia: string }[];
};


export function CuadriculaReto({ reto }: { reto: RetoLigero }) {
  const { retos } = useDatos();
  const montado = useMontado();
  const hechos = montado ? retos[reto.id] ?? {} : {};
  const n = Object.keys(hechos).length;
  const base = rutaReto(reto);
  return (
    <div>
      <BarraProgreso valor={n} total={reto.items.length} etiqueta="Tu avance" />
      <ol className="mt-6 grid grid-cols-4 gap-2 sm:grid-cols-7" aria-label={`Días de ${reto.titulo}`}>
        {reto.items.map((it) => {
          const hecho = Boolean(hechos[String(it.dia)]);
          return (
            <li key={it.dia}>
              <Link
                href={`${base}/${it.dia}`}
                title={`${it.referencia} · ${it.titulo}`}
                aria-label={`Día ${it.dia}: ${it.referencia}, ${it.titulo}${hecho ? ", completado" : ""}`}
                className={`group relative flex aspect-square flex-col items-center justify-center rounded-2xl border text-center transition hover:-translate-y-0.5 ${hecho ? "border-gold bg-gradient-to-br from-gold to-gold-light text-night shadow-md" : "border-marian/10 bg-white text-marian hover:border-gold/50 dark:border-white/10 dark:bg-white/5 dark:text-ivory"}`}
              >
                <span className="font-display text-2xl font-bold leading-none">{it.dia}</span>
                <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-wider opacity-70">{hecho ? "Hecho" : "Cap."}</span>
                {hecho && <Check className="absolute right-1.5 top-1.5 h-3.5 w-3.5" strokeWidth={3} />}
              </Link>
            </li>
          );
        })}
      </ol>
      <Reconocimiento reto={reto} completados={n} />
    </div>
  );
}

function Reconocimiento({ reto, completados }: { reto: RetoLigero; completados: number }) {
  const { nombre } = useDatos();
  const [texto, setTexto] = useState("");
  const total = reto.items.length;
  const listo = completados >= total;
  const generar = async () => {
    const n = (texto || nombre).trim();
    if (n && n !== nombre) acciones.nombre(n);
    // El lienzo solo usa fuentes ya cargadas: forzar la carga de las tipografías de la marca
    await Promise.all([
      "700 88px 'Cormorant Garamond'", "italic 500 36px 'Cormorant Garamond'",
      "400 38px 'EB Garamond'", "italic 400 32px 'EB Garamond'", "600 26px 'Inter Variable'",
    ].map((f) => document.fonts.load(f).catch(() => null)));
    const W = 1600, H = 1130;
    const c = document.createElement("canvas");
    c.width = W; c.height = H;
    const g = c.getContext("2d")!;
    const grad = g.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, "#0b2850"); grad.addColorStop(1, "#173f70");
    g.fillStyle = grad; g.fillRect(0, 0, W, H);
    g.strokeStyle = "#b59452"; g.lineWidth = 4; g.strokeRect(50, 50, W - 100, H - 100);
    g.strokeStyle = "rgba(230,202,140,.5)"; g.lineWidth = 1.5; g.strokeRect(70, 70, W - 140, H - 140);
    g.fillStyle = "#e6ca8c";
    g.fillRect(W / 2 - 4, 120, 8, 70); g.fillRect(W / 2 - 25, 140, 50, 8);
    g.textAlign = "center";
    g.fillStyle = "#e6ca8c"; g.font = "600 26px 'Inter Variable', Inter, sans-serif";
    g.fillText("E V A N G E L I Z A N D O   2 0 2 7", W / 2, 250);
    g.fillStyle = "#faf7f0"; g.font = "700 88px 'Cormorant Garamond', Georgia, serif";
    g.fillText("Reconocimiento", W / 2, 360);
    g.font = "italic 500 36px 'Cormorant Garamond', Georgia, serif"; g.fillStyle = "rgba(250,247,240,.8)";
    g.fillText("Se otorga a", W / 2, 450);
    g.fillStyle = "#e6ca8c"; g.font = "700 96px 'Cormorant Garamond', Georgia, serif";
    g.fillText(n || "Peregrino de la fe", W / 2, 570);
    g.fillStyle = "rgba(250,247,240,.9)"; g.font = "400 38px 'EB Garamond', Georgia, serif";
    g.fillText(`por completar el ${reto.titulo}`, W / 2, 670);
    g.font = "italic 400 38px 'EB Garamond', Georgia, serif";
    g.fillText(reto.reconocimiento, W / 2, 722);
    if (reto.versoReconocimiento) {
      g.font = "italic 400 32px 'EB Garamond', Georgia, serif"; g.fillStyle = "rgba(230,202,140,.95)";
      g.fillText(`«${reto.versoReconocimiento.texto}» (${reto.versoReconocimiento.cita})`, W / 2, 830);
    }
    g.fillStyle = "rgba(250,247,240,.6)"; g.font = "500 24px 'Inter Variable', Inter, sans-serif";
    g.fillText(`${reto.lema} · Año Santo Jubilar Jacobeo 2027 · ${new Date().toLocaleDateString("es-GT", { day: "numeric", month: "long", year: "numeric" })}`, W / 2, 960);
    g.font = "400 20px 'Inter Variable', Inter, sans-serif"; g.fillStyle = "rgba(250,247,240,.4)";
    g.fillText("Reconocimiento personal y simbólico de la aplicación EvangelizAndo 2027", W / 2, 1010);
    c.toBlob((b) => b && descargar(b, `reconocimiento-${reto.id}.png`), "image/png");
  };

  return (
    <div className={`mt-10 overflow-hidden rounded-3xl border p-6 sm:p-8 ${listo ? "border-gold bg-gradient-to-br from-marian to-marian-2 text-ivory" : "border-dashed border-marian/20 dark:border-white/15"}`}>
      <div className="flex items-start gap-4">
        <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl ${listo ? "bg-gold text-night" : "bg-marian/5 text-marian/40 dark:bg-white/5 dark:text-ivory/40"}`}>
          {listo ? <Award className="h-7 w-7" /> : <Lock className="h-6 w-6" />}
        </span>
        <div className="flex-1">
          <p className={`etiqueta ${listo ? "text-gold-light" : ""}`}>Reconocimiento digital</p>
          <p className={`font-display text-2xl font-semibold ${listo ? "" : "text-marian dark:text-ivory"}`}>
            {listo ? `¡Lo lograste! Completaste los ${total} días.` : `Completa los ${total} días para desbloquearlo`}
          </p>
          {listo ? (
            <div className="mt-4 flex flex-wrap gap-2">
              <label htmlFor="nombre-cert" className="sr-only">Tu nombre para el reconocimiento</label>
              <input
                id="nombre-cert"
                value={texto || nombre}
                onChange={(e) => setTexto(e.target.value)}
                placeholder="Escribe tu nombre"
                className="min-w-0 flex-1 rounded-full border border-gold/40 bg-white/10 px-4 py-2.5 text-sm text-ivory placeholder:text-ivory/50 focus:outline-none focus:ring-2 focus:ring-gold"
              />
              <button type="button" onClick={generar} className="inline-flex items-center gap-2 rounded-full bg-gold px-5 py-2.5 text-sm font-semibold text-night hover:bg-gold-light">
                <Download className="h-4 w-4" /> Descargar
              </button>
            </div>
          ) : (
            <p className="mt-1 text-sm text-ink/60 dark:text-ivory/60">Faltan {total - completados}. Podrás descargarlo como imagen para compartirlo.</p>
          )}
        </div>
      </div>
    </div>
  );
}
