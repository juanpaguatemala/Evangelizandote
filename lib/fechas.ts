export const ANIO = 2027;
export const ZONA = "America/Guatemala";
export const INICIO = `${ANIO}-01-01`;
export const FIN = `${ANIO}-12-31`;

export const MESES = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];
export const DIAS_CORTOS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

/** Fecha de hoy (AAAA-MM-DD) en la zona horaria de Guatemala. */
export function hoyGuatemala(ahora: Date = new Date()): string {
  const f = new Intl.DateTimeFormat("en-CA", {
    timeZone: ZONA, year: "numeric", month: "2-digit", day: "2-digit",
  });
  return f.format(ahora);
}

function aUTC(fecha: string) {
  const [y, m, d] = fecha.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d));
}

export function sumarDias(fecha: string, n: number): string {
  const d = aUTC(fecha);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}

export function esFechaValida(fecha: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(fecha)) return false;
  return aUTC(fecha).toISOString().slice(0, 10) === fecha;
}

export function enRango(fecha: string) {
  return fecha >= INICIO && fecha <= FIN;
}

/** «Viernes 1 de enero de 2027» */
export function fechaLarga(fecha: string, conAnio = true): string {
  const d = aUTC(fecha);
  const s = new Intl.DateTimeFormat("es-GT", {
    timeZone: "UTC", weekday: "long", day: "numeric", month: "long", ...(conAnio ? { year: "numeric" } : {}),
  }).format(d);
  return s.charAt(0).toUpperCase() + s.slice(1).replace(",", "");
}

export function fechaCorta(fecha: string): string {
  const d = aUTC(fecha);
  return `${d.getUTCDate()} de ${MESES[d.getUTCMonth()]}`;
}

export function diaDelAnio(fecha: string): number {
  return Math.round((aUTC(fecha).getTime() - aUTC(`${fecha.slice(0, 4)}-01-01`).getTime()) / 86400000) + 1;
}

/** Lunes = 0 … Domingo = 6 */
export function diaSemanaLunes(fecha: string): number {
  return (aUTC(fecha).getUTCDay() + 6) % 7;
}

export function diasDelMes(anio: number, mes: number): string[] {
  const n = new Date(Date.UTC(anio, mes, 0)).getUTCDate();
  return Array.from({ length: n }, (_, i) => `${anio}-${String(mes).padStart(2, "0")}-${String(i + 1).padStart(2, "0")}`);
}

export function todasLasFechas(anio = ANIO): string[] {
  return Array.from({ length: 12 }, (_, i) => diasDelMes(anio, i + 1)).flat();
}

/** Milisegundos hasta la medianoche del 1 de enero de 2027 en Guatemala (UTC-6, sin horario de verano). */
export function msHastaInicio(ahora: Date = new Date()): number {
  return Date.UTC(ANIO, 0, 1, 6, 0, 0) - ahora.getTime();
}
