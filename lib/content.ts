import "server-only";
import { readdirSync, readFileSync, existsSync } from "node:fs";
import path from "node:path";
import type {
  DiaCalendario,
  DiaContenido,
  DiaResumen,
  LibroBiblico,
  MesContenido,
  PortadaMes,
  Reto,
  Revista,
} from "@/types/contenido";
import { ANIO } from "@/lib/fechas";

/**
 * Todo el contenido editorial vive en /content como JSON.
 * Para publicar un mes nuevo basta con agregar content/2027/MM-mes.json:
 * este módulo lo detecta automáticamente al compilar.
 */
const CONTENT_DIR = path.join(process.cwd(), "content");

function leerJSON<T>(rel: string): T {
  return JSON.parse(readFileSync(path.join(CONTENT_DIR, rel), "utf8")) as T;
}

let cacheMeses: MesContenido[] | null = null;
export function getMeses(): MesContenido[] {
  if (cacheMeses) return cacheMeses;
  const dir = path.join(CONTENT_DIR, String(ANIO));
  cacheMeses = readdirSync(dir)
    .filter((f) => /^\d{2}-[a-z]+\.json$/.test(f))
    .sort()
    .map((f) => leerJSON<MesContenido>(`${ANIO}/${f}`));
  return cacheMeses;
}

let cacheDias: Map<string, DiaContenido> | null = null;
function mapaDias() {
  if (!cacheDias) {
    cacheDias = new Map();
    for (const m of getMeses()) for (const d of m.dias) cacheDias.set(d.fecha, d);
  }
  return cacheDias;
}

export function getDia(fecha: string): DiaContenido | null {
  return mapaDias().get(fecha) ?? null;
}

export function getPortadas(): Record<number, PortadaMes> {
  return Object.fromEntries(getMeses().filter((m) => m.portada).map((m) => [m.mes, m.portada!]));
}

export function getMesDe(fecha: string): MesContenido | null {
  const mes = Number(fecha.slice(5, 7));
  return getMeses().find((m) => m.mes === mes) ?? null;
}

let cacheCal: DiaCalendario[] | null = null;
export function getCalendario(): DiaCalendario[] {
  if (!cacheCal) cacheCal = leerJSON<{ dias: DiaCalendario[] }>(`${ANIO}/calendario.json`).dias;
  return cacheCal;
}

export function getDiaCalendario(fecha: string): DiaCalendario | null {
  return getCalendario().find((d) => d.fecha === fecha) ?? null;
}

/** Une calendario general y contenido publicado. El contenido de la revista tiene prioridad. */
export function getResumenes(): DiaResumen[] {
  return getCalendario().map((c, i) => {
    const d = getDia(c.fecha);
    const ev = d?.palabra.lecturas.find((l) => l.tipo === "evangelio");
    return {
      fecha: c.fecha,
      diaDelAnio: i + 1,
      diaSemana: c.diaSemana,
      celebracion: d?.celebracion ?? c.celebracion,
      tiempoLiturgico: d?.tiempoLiturgico ?? c.tiempoLiturgico,
      ciclo: d?.ciclo ?? c.ciclo,
      rango: d?.rango ?? c.rango,
      colorLiturgico: d?.colorLiturgico ?? c.colorLiturgico,
      disponible: Boolean(d),
      tituloMeditacion: d?.meditacion.titulo ?? null,
      evangelio: ev?.cita ?? null,
      nota: c.nota,
    };
  });
}

export function getRetos(): Reto[] {
  const dir = path.join(CONTENT_DIR, "retos");
  return readdirSync(dir)
    .filter((f) => f.endsWith(".json"))
    .sort()
    .map((f) => leerJSON<Reto>(`retos/${f}`));
}

export function getReto(idOSlug: string): Reto | null {
  return getRetos().find((r) => r.id === idOSlug || r.slug === idOSlug) ?? null;
}

export function getLibro(rel: string | null): LibroBiblico | null {
  if (!rel || !existsSync(path.join(CONTENT_DIR, rel))) return null;
  return leerJSON<LibroBiblico>(rel);
}

export function getRevistas(): Revista[] {
  return leerJSON<Revista[]>("revistas.json").filter((r) => r.publicada);
}

export interface Jacobeo {
  titulo: string;
  subtitulo: string;
  estado: string;
  avisoEditorial: string;
  secciones: { id: string; titulo: string; parrafos: string[] }[];
  simbolos: { nombre: string; icono: string; texto: string }[];
  etapas: { mes: number; nombre: string; titulo: string | null; lema: string | null; texto: string | null; fuente: string | null }[];
  oracionPeregrino: { titulo: string; texto: string | null; nota: string };
  pasaporte: { titulo: string; descripcion: string; aviso: string };
}

export function getJacobeo(): Jacobeo {
  return leerJSON<Jacobeo>("jacobeo.json");
}
