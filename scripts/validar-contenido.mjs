#!/usr/bin/env node
/**
 * Valida el contenido editorial antes de compilar.
 * Detecta fechas duplicadas, campos faltantes, citas con formato incorrecto,
 * versículos fuera de rango y archivos (imágenes, PDF) inexistentes.
 *
 * Uso: npm run validar        (se ejecuta también antes de cada `npm run build`)
 * Sale con código 1 si hay errores. Las advertencias no detienen la compilación.
 */
import { readFileSync, readdirSync, existsSync } from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const C = path.join(ROOT, "content");
const errores = [];
const avisos = [];
const err = (donde, msg) => errores.push(`✗ ${donde}: ${msg}`);
const aviso = (donde, msg) => avisos.push(`! ${donde}: ${msg}`);
const leer = (rel) => {
  try {
    return JSON.parse(readFileSync(path.join(C, rel), "utf8"));
  } catch (e) {
    err(rel, `JSON inválido (${e.message})`);
    return null;
  }
};
const existePublico = (url) => !url || existsSync(path.join(ROOT, "public", url.replace(/^\//, "")));
const vacio = (v) => v === undefined || v === null || (typeof v === "string" && !v.trim());

const TIPOS = new Set(["primera", "salmo", "segunda", "evangelio", "alternativa"]);
const RANGOS = new Set(["solemnidad", "fiesta", "memoria", "memoria-libre", "domingo", "feria", "conmemoracion"]);
const COLORES = new Set(["blanco", "verde", "rojo", "morado", "rosa", "negro"]);
// «Jn 1,1-18», «Sal 66», «Eclo 24,1-4.8-12», «Heb 7,25-28; 8,1-6», «1 Jn 2,22-28»
const TRAMO = "\\d+[a-z]?(?:-\\d+[a-z]?)?";
const CAP = `\\d+(?:,${TRAMO}(?:\\.${TRAMO})*)?`;
const CITA = new RegExp(`^(?:[1-3] )?[A-ZÁÉÍÓÚ][a-záéíóúñ]{0,5} ${CAP}(?:; ${CAP})*$`);

// ---------- Meses ----------
const anio = "2027";
const fechasVistas = new Map();
const archivosMes = readdirSync(path.join(C, anio)).filter((f) => /^\d{2}-[a-z]+\.json$/.test(f)).sort();
for (const archivo of archivosMes) {
  const rel = `${anio}/${archivo}`;
  const m = leer(rel);
  if (!m) continue;
  const mesNum = Number(archivo.slice(0, 2));
  if (m.mes !== mesNum) err(rel, `"mes" es ${m.mes} pero el archivo es del mes ${mesNum}`);
  for (const k of ["nombre", "tomo", "tema", "fuente"]) if (vacio(m[k])) err(rel, `falta "${k}"`);
  if (m.portada && !existePublico(m.portada.imagen)) err(rel, `no existe la imagen de portada ${m.portada.imagen}`);
  if (!Array.isArray(m.dias)) { err(rel, `falta la lista "dias"`); continue; }

  const diasEnMes = new Date(Date.UTC(Number(anio), mesNum, 0)).getUTCDate();
  if (m.dias.length !== diasEnMes) aviso(rel, `contiene ${m.dias.length} de ${diasEnMes} días (los faltantes se mostrarán como «próxima publicación»)`);

  for (const d of m.dias) {
    const donde = `${rel} › ${d.fecha ?? "¿sin fecha?"}`;
    if (!/^\d{4}-\d{2}-\d{2}$/.test(d.fecha ?? "")) { err(donde, "fecha con formato inválido (use AAAA-MM-DD)"); continue; }
    if (!d.fecha.startsWith(`${anio}-${archivo.slice(0, 2)}`)) err(donde, "la fecha no pertenece a este mes");
    if (fechasVistas.has(d.fecha)) err(donde, `fecha duplicada (también en ${fechasVistas.get(d.fecha)})`);
    fechasVistas.set(d.fecha, rel);

    for (const k of ["diaSemana", "celebracion", "tiempoLiturgico"]) if (vacio(d[k])) err(donde, `falta "${k}"`);
    if (!RANGOS.has(d.rango)) err(donde, `rango desconocido "${d.rango}"`);
    if (!COLORES.has(d.colorLiturgico)) err(donde, `color litúrgico desconocido "${d.colorLiturgico}"`);
    const dow = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"][new Date(d.fecha + "T12:00:00Z").getUTCDay()];
    if (d.diaSemana !== dow) err(donde, `el día de la semana debería ser ${dow}, no ${d.diaSemana}`);
    if (d.imagen && !existePublico(d.imagen)) err(donde, `no existe la imagen ${d.imagen}`);
    if (d.santoral?.imagen && !existePublico(d.santoral.imagen)) err(donde, `no existe la imagen del santo ${d.santoral.imagen}`);

    // Palabra
    const lect = d.palabra?.lecturas ?? [];
    if (vacio(d.palabra?.traduccion)) err(donde, "falta identificar la traducción bíblica");
    if (!lect.some((l) => l.tipo === "evangelio")) err(donde, "no hay Evangelio");
    if (!lect.some((l) => l.tipo === "salmo")) aviso(donde, "no hay salmo");
    if (!lect.some((l) => l.tipo === "primera")) err(donde, "no hay primera lectura");
    for (const l of lect) {
      const dl = `${donde} › ${l.cita}`;
      if (!TIPOS.has(l.tipo)) err(dl, `tipo de lectura desconocido "${l.tipo}"`);
      if (/:/.test(l.cita ?? "")) err(dl, "la cita usa dos puntos; use coma entre capítulo y versículo (Jn 3,16)");
      else if (!CITA.test(l.cita ?? "")) err(dl, "cita con formato no reconocido (ejemplos válidos: Jn 3,16 · Mt 2,1-12 · Sal 71)");
      if (!l.versiculos?.length) err(dl, "la lectura no tiene versículos");
      let prev = null;
      for (const v of l.versiculos ?? []) {
        if (vacio(v.texto)) err(dl, `versículo ${v.cap},${v.vers} vacío`);
        if (prev && (v.cap < prev.cap || (v.cap === prev.cap && v.vers <= prev.vers))) err(dl, `versículos fuera de orden o repetidos (${prev.cap},${prev.vers} → ${v.cap},${v.vers})`);
        prev = v;
      }
    }
    // Secciones
    if (vacio(d.meditacion?.texto)) err(donde, "falta el texto de la meditación");
    if (vacio(d.meditacion?.titulo)) aviso(donde, "la meditación no tiene título");
    for (const k of ["titulo", "texto"]) if (vacio(d.formacion?.[k])) err(donde, `falta formacion.${k}`);
    for (const k of ["ejercicio", "pregunta", "oracion"]) if (vacio(d.encuentro?.[k])) err(donde, `falta encuentro.${k}`);
    if (vacio(d.santoral?.nombre)) err(donde, "falta el nombre del santo o celebración");
    if (vacio(d.santoral?.biografia)) aviso(donde, "santoral sin biografía (se mostrará «próximamente»)");
    for (const r of d.revision ?? []) aviso(donde, `revisión pendiente: ${r}`);
  }
}

// ---------- Calendario ----------
const cal = leer(`${anio}/calendario.json`);
if (cal) {
  if (cal.dias?.length !== 365) err("calendario.json", `tiene ${cal.dias?.length} días; se esperaban 365`);
  const vistos = new Set();
  for (const d of cal.dias ?? []) {
    if (vistos.has(d.fecha)) err("calendario.json", `fecha duplicada ${d.fecha}`);
    vistos.add(d.fecha);
    if (!COLORES.has(d.colorLiturgico)) err("calendario.json", `${d.fecha}: color desconocido`);
    if (!RANGOS.has(d.rango)) err("calendario.json", `${d.fecha}: rango desconocido`);
  }
}

// ---------- Retos ----------
for (const archivo of readdirSync(path.join(C, "retos")).filter((f) => f.endsWith(".json"))) {
  const rel = `retos/${archivo}`;
  const r = leer(rel);
  if (!r) continue;
  for (const k of ["id", "titulo", "lema", "libro", "inicio", "fin", "traduccion"]) if (vacio(r[k])) err(rel, `falta "${k}"`);
  let libro = null;
  if (r.textoFuente) {
    if (!existsSync(path.join(C, r.textoFuente))) err(rel, `no existe el texto bíblico ${r.textoFuente}`);
    else libro = leer(r.textoFuente);
  }
  const dias = new Set();
  for (const it of r.items ?? []) {
    const donde = `${rel} › día ${it.dia}`;
    if (dias.has(it.dia)) err(donde, "día duplicado");
    dias.add(it.dia);
    for (const k of ["fecha", "referencia", "titulo", "analisis", "desafio"]) if (vacio(it[k])) err(donde, `falta "${k}"`);
    if (it.fecha < r.inicio || it.fecha > r.fin) err(donde, "la fecha está fuera del periodo del reto");
    if (/:/.test(it.referencia ?? "") || /:/.test(it.citasClave ?? "")) err(donde, "use coma, no dos puntos, en las citas");
    if (libro && !libro.capitulos?.[String(it.capitulo)]) err(donde, `el texto bíblico no tiene el capítulo ${it.capitulo}`);
  }
  for (let i = 1; i <= (r.items?.length ?? 0); i++) if (!dias.has(i)) err(rel, `falta el día ${i}`);
}

// ---------- Revistas ----------
const revistas = leer("revistas.json") ?? [];
const ids = new Set();
for (const rv of revistas) {
  const donde = `revistas.json › ${rv.id}`;
  if (ids.has(rv.id)) err(donde, "id duplicado");
  ids.add(rv.id);
  for (const k of ["tomo", "mes", "tema", "descripcion", "portada", "pdf"]) if (vacio(rv[k])) err(donde, `falta "${k}"`);
  if (rv.publicada) {
    if (!existePublico(rv.portada)) err(donde, `no existe la portada ${rv.portada}`);
    if (!existePublico(rv.pdf)) err(donde, `no existe el PDF ${rv.pdf}`);
  }
}

// ---------- Resultado ----------
const verbose = process.argv.includes("--detalle");
if (avisos.length) {
  console.log(`\nAdvertencias (${avisos.length}):`);
  (verbose ? avisos : avisos.slice(0, 12)).forEach((a) => console.log("  " + a));
  if (!verbose && avisos.length > 12) console.log(`  … y ${avisos.length - 12} más (npm run validar -- --detalle)`);
}
if (errores.length) {
  console.error(`\nErrores (${errores.length}):`);
  errores.forEach((e) => console.error("  " + e));
  console.error("\nCorrige los errores antes de publicar.\n");
  process.exit(1);
}
console.log(`\n✓ Contenido válido: ${fechasVistas.size} días publicados, ${archivosMes.length} mes(es), ${revistas.length} revista(s).\n`);
