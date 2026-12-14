#!/usr/bin/env node
/**
 * Genera content/2027/calendario.json: tiempo litúrgico, color, rango y celebración
 * de cada día del año, calculados con las normas generales del Calendario Romano.
 *
 * Es una base de trabajo. Las celebraciones propias de Guatemala y los traslados
 * que decida la Conferencia Episcopal deben corregirse a mano en el JSON generado
 * (o aquí, en EXCEPCIONES) y quedan señaladas con "revisar": true.
 *
 * Uso: node scripts/generar-calendario.mjs [año]
 */
import { writeFileSync, mkdirSync } from "node:fs";

const YEAR = Number(process.argv[2] ?? 2027);
const DIAS = ["Domingo", "Lunes", "Martes", "Miércoles", "Jueves", "Viernes", "Sábado"];
const ORD = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV",
  "XVI", "XVII", "XVIII", "XIX", "XX", "XXI", "XXII", "XXIII", "XXIV", "XXV", "XXVI", "XXVII", "XXVIII", "XXIX",
  "XXX", "XXXI", "XXXII", "XXXIII", "XXXIV"];

const d = (m, day) => new Date(Date.UTC(YEAR, m - 1, day));
const add = (dt, n) => new Date(dt.getTime() + n * 86400000);
const iso = (dt) => dt.toISOString().slice(0, 10);
const dow = (dt) => dt.getUTCDay();
const diff = (a, b) => Math.round((a - b) / 86400000);

function pascua(y) {
  const a = y % 19, b = Math.floor(y / 100), c = y % 100, dd = Math.floor(b / 4), e = b % 4;
  const f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
  const h = (19 * a + b - dd - g + 15) % 30, i = Math.floor(c / 4), k = c % 4;
  const l = (32 + 2 * e + 2 * i - h - k) % 7, m = Math.floor((a + 11 * h + 22 * l) / 451);
  const month = Math.floor((h + l - 7 * m + 114) / 31), day = ((h + l - 7 * m + 114) % 31) + 1;
  return d(month, day);
}

const easter = pascua(YEAR);
const ashWed = add(easter, -46);
const palm = add(easter, -7);
const pentecost = add(easter, 49);
const epiphany = d(1, 6);
// Bautismo: domingo después del 6 de enero (si la Epifanía cae en 7 u 8, el lunes siguiente)
let baptism = add(epiphany, 7 - dow(epiphany) || 7);
const christmas = d(12, 25);
const advent1 = add(christmas, -(dow(christmas) || 7) - 21);
const christKing = add(advent1, -7);

// Ciclo dominical del año litúrgico que termina en noviembre de YEAR
const cicloAntes = ["C", "A", "B"][YEAR % 3];      // 2027 -> B
const cicloDespues = ["A", "B", "C"][YEAR % 3];    // desde Adviento 2027 -> C
const parAntes = YEAR % 2 === 0 ? "II" : "I";
const parDespues = (YEAR + 1) % 2 === 0 ? "II" : "I";

const fixed = {
  "01-01": ["Santa María, Madre de Dios", "solemnidad", "blanco"],
  "01-06": ["Epifanía del Señor", "solemnidad", "blanco"],
  "01-25": ["Conversión de san Pablo", "fiesta", "blanco"],
  "02-02": ["Presentación del Señor", "fiesta", "blanco"],
  "02-22": ["Cátedra de san Pedro", "fiesta", "blanco"],
  "03-19": ["San José, esposo de la Virgen María", "solemnidad", "blanco"],
  "03-25": ["Anunciación del Señor", "solemnidad", "blanco"],
  "04-25": ["San Marcos, evangelista", "fiesta", "rojo"],
  "05-03": ["Santos Felipe y Santiago, apóstoles", "fiesta", "rojo"],
  "05-14": ["San Matías, apóstol", "fiesta", "rojo"],
  "05-31": ["Visitación de la Virgen María", "fiesta", "blanco"],
  "06-24": ["Natividad de san Juan Bautista", "solemnidad", "blanco"],
  "06-29": ["Santos Pedro y Pablo, apóstoles", "solemnidad", "rojo"],
  "07-03": ["Santo Tomás, apóstol", "fiesta", "rojo"],
  "07-22": ["Santa María Magdalena", "fiesta", "blanco"],
  "07-25": ["Santiago, apóstol", "fiesta", "rojo"],
  "08-06": ["Transfiguración del Señor", "fiesta", "blanco"],
  "08-10": ["San Lorenzo, diácono y mártir", "fiesta", "rojo"],
  "08-15": ["Asunción de la Virgen María", "solemnidad", "blanco"],
  "08-24": ["San Bartolomé, apóstol", "fiesta", "rojo"],
  "09-08": ["Natividad de la Virgen María", "fiesta", "blanco"],
  "09-14": ["Exaltación de la Santa Cruz", "fiesta", "rojo"],
  "09-21": ["San Mateo, apóstol y evangelista", "fiesta", "rojo"],
  "09-29": ["Santos Miguel, Gabriel y Rafael, arcángeles", "fiesta", "blanco"],
  "10-18": ["San Lucas, evangelista", "fiesta", "rojo"],
  "10-28": ["Santos Simón y Judas, apóstoles", "fiesta", "rojo"],
  "11-01": ["Todos los Santos", "solemnidad", "blanco"],
  "11-02": ["Conmemoración de todos los fieles difuntos", "conmemoracion", "morado"],
  "11-09": ["Dedicación de la Basílica de Letrán", "fiesta", "blanco"],
  "11-30": ["San Andrés, apóstol", "fiesta", "rojo"],
  "12-08": ["Inmaculada Concepción de la Virgen María", "solemnidad", "blanco"],
  "12-12": ["Nuestra Señora de Guadalupe", "fiesta", "blanco"],
  "12-25": ["Natividad del Señor", "solemnidad", "blanco"],
  "12-26": ["San Esteban, protomártir", "fiesta", "rojo"],
  "12-27": ["San Juan, apóstol y evangelista", "fiesta", "blanco"],
  "12-28": ["Santos Inocentes, mártires", "fiesta", "rojo"],
};

const PESO = { solemnidad: 4, conmemoracion: 3.5, fiesta: 2, memoria: 1, feria: 0, domingo: 3 };

function tiempoDe(dt) {
  if (dt < baptism || iso(dt) === iso(baptism)) return "Tiempo de Navidad";
  if (dt < ashWed) return "Tiempo Ordinario";
  if (dt < add(easter, -3)) return "Cuaresma";
  if (dt < easter) return "Triduo Pascual";
  if (dt <= pentecost) return "Tiempo de Pascua";
  if (dt < advent1) return "Tiempo Ordinario";
  if (dt < christmas) return "Adviento";
  return "Tiempo de Navidad";
}

function semanaOrdinaria(dt) {
  if (dt < ashWed) return Math.floor(diff(dt, add(baptism, 1)) / 7) + 1 + (dow(dt) === 0 ? 1 : 0);
  // después de Pentecostés: contar hacia atrás desde Cristo Rey (semana 34)
  const sundayOnOrBefore = add(dt, -dow(dt));
  return 34 - diff(christKing, sundayOnOrBefore) / 7;
}

const movibles = new Map([
  [iso(ashWed), ["Miércoles de Ceniza", "solemnidad", "morado"]],
  [iso(palm), ["Domingo de Ramos de la Pasión del Señor", "solemnidad", "rojo"]],
  [iso(add(easter, -3)), ["Jueves Santo — Cena del Señor", "solemnidad", "blanco"]],
  [iso(add(easter, -2)), ["Viernes Santo — Pasión del Señor", "solemnidad", "rojo"]],
  [iso(add(easter, -1)), ["Sábado Santo — Vigilia Pascual", "solemnidad", "blanco"]],
  [iso(easter), ["Domingo de Pascua de la Resurrección del Señor", "solemnidad", "blanco"]],
  [iso(add(easter, 7)), ["Domingo II de Pascua o de la Divina Misericordia", "solemnidad", "blanco"]],
  [iso(add(easter, 39)), ["Ascensión del Señor", "solemnidad", "blanco"]],
  [iso(pentecost), ["Domingo de Pentecostés", "solemnidad", "rojo"]],
  [iso(add(pentecost, 1)), ["Bienaventurada Virgen María, Madre de la Iglesia", "memoria", "blanco"]],
  [iso(add(pentecost, 7)), ["Santísima Trinidad", "solemnidad", "blanco"]],
  [iso(add(pentecost, 11)), ["Santísimo Cuerpo y Sangre de Cristo", "solemnidad", "blanco"]],
  [iso(add(pentecost, 19)), ["Sagrado Corazón de Jesús", "solemnidad", "blanco"]],
  [iso(add(pentecost, 20)), ["Inmaculado Corazón de la Virgen María", "memoria", "blanco"]],
  [iso(christKing), ["Jesucristo, Rey del Universo", "solemnidad", "blanco"]],
  [iso(baptism), ["Bautismo del Señor", "fiesta", "blanco"]],
]);

const notas = {};
const nota = (k, t) => (notas[k] = (notas[k] ? notas[k] + " " : "") + t);
// Anunciación: si cae en Semana Santa u Octava de Pascua se traslada al lunes después del II domingo de Pascua
let anunciacion = d(3, 25);
if (anunciacion >= palm && anunciacion <= add(easter, 7)) {
  const nueva = add(easter, 8);
  nota(iso(anunciacion), "La Anunciación coincide con Semana Santa y se traslada al " + iso(nueva) + ".");
  movibles.set(iso(nueva), fixed["03-25"]);
  delete fixed["03-25"];
}
nota(iso(add(easter, 39)), "En algunos países la Ascensión se traslada al domingo siguiente. Verificar con la Conferencia Episcopal de Guatemala.");
nota(iso(add(pentecost, 11)), "Verificar si en Guatemala se celebra en jueves o se traslada al domingo.");
nota("2027-01-06", "Verificar si en Guatemala la Epifanía se celebra el 6 de enero o se traslada al domingo.");
nota("2027-07-25", "El 25 de julio cae en domingo: por eso 2027 es Año Santo Jacobeo.");

const dias = [];
for (let dt = d(1, 1); dt.getUTCFullYear() === YEAR; dt = add(dt, 1)) {
  const k = iso(dt);
  const mmdd = k.slice(5);
  const t = tiempoDe(dt);
  const domingo = dow(dt) === 0;
  const despuesAdviento = dt >= advent1;
  let color = { "Adviento": "morado", "Cuaresma": "morado", "Tiempo de Pascua": "blanco", "Tiempo de Navidad": "blanco", "Triduo Pascual": "blanco", "Tiempo Ordinario": "verde" }[t];
  let celebracion = null, rango = domingo ? "domingo" : "feria";

  if (domingo) {
    if (t === "Tiempo Ordinario") celebracion = `Domingo ${ORD[semanaOrdinaria(dt)]} del Tiempo Ordinario`;
    if (t === "Adviento") celebracion = `Domingo ${ORD[diff(dt, advent1) / 7 + 1]} de Adviento`;
    if (t === "Cuaresma") celebracion = `Domingo ${ORD[diff(dt, add(ashWed, 4)) / 7 + 1]} de Cuaresma`;
    if (t === "Tiempo de Pascua") celebracion = `Domingo ${ORD[diff(dt, easter) / 7 + 1]} de Pascua`;
    if (t === "Tiempo de Navidad") celebracion = dt < epiphany && dt.getUTCMonth() === 0 ? "Domingo II después de Navidad" : "Domingo de Navidad";
    if (k === iso(add(ashWed, 25))) color = "rosa"; // Laetare
    if (t === "Adviento" && diff(dt, advent1) === 14) color = "rosa"; // Gaudete
  }
  if (t === "Tiempo de Pascua" && diff(dt, easter) < 8) { rango = "solemnidad"; celebracion = celebracion ?? `${DIAS[dow(dt)]} de la Octava de Pascua`; }
  if (t === "Tiempo de Navidad" && dt >= christmas && !celebracion) celebracion = `Octava de Navidad`;

  const candidatos = [];
  if (movibles.has(k)) candidatos.push(movibles.get(k));
  if (fixed[mmdd]) candidatos.push(fixed[mmdd]);
  for (const [nombre, r, c] of candidatos) {
    const esMovible = movibles.has(k) && movibles.get(k)[0] === nombre;
    const privilegiado = domingo && ["Adviento", "Cuaresma", "Tiempo de Pascua"].includes(t);
    const fiestaDelSenor = r === "fiesta" && /Señor|Cruz|Letrán/.test(nombre);
    let gana;
    if (esMovible) gana = true;                                   // celebraciones propias del tiempo
    else if (privilegiado) gana = false;                          // domingos de Adviento, Cuaresma y Pascua
    else if (domingo) gana = r === "solemnidad" || fiestaDelSenor; // domingos del T. Ordinario y de Navidad
    else gana = (PESO[r] ?? 0) > (PESO[rango] ?? 0);
    if (gana) { celebracion = nombre; rango = r; color = c; }
    else nota(k, `Coincide con ${nombre}, que este año cede ante la celebración del día.`);
  }
  // Sagrada Familia: domingo dentro de la octava de Navidad, o 30 de diciembre si no hay domingo
  if (dt.getUTCMonth() === 11 && dt.getUTCDate() >= 26) {
    const sundayInOctave = [26, 27, 28, 29, 30, 31].map((x) => d(12, x)).find((x) => dow(x) === 0);
    const sf = sundayInOctave ?? d(12, 30);
    if (k === iso(sf)) { celebracion = "Sagrada Familia de Jesús, María y José"; rango = "fiesta"; color = "blanco"; }
  }
  if (dt.getUTCMonth() === 0 && dt.getUTCDate() === 1) { celebracion = "Santa María, Madre de Dios"; rango = "solemnidad"; color = "blanco"; }

  dias.push({
    fecha: k,
    diaSemana: DIAS[dow(dt)],
    tiempoLiturgico: t,
    ciclo: `Ciclo ${despuesAdviento ? cicloDespues : cicloAntes} / año ${despuesAdviento ? parDespues : parAntes}`,
    celebracion,
    rango,
    colorLiturgico: color,
    nota: notas[k] ?? null,
    revisar: Boolean(notas[k]),
  });
}

mkdirSync(`content/${YEAR}`, { recursive: true });
writeFileSync(`content/${YEAR}/calendario.json`, JSON.stringify({
  anio: YEAR,
  fuente: "Calculado con las normas generales del Calendario Romano. Pendiente de cotejo con el calendario de la Conferencia Episcopal de Guatemala.",
  fechasClave: {
    bautismo: iso(baptism), miercolesCeniza: iso(ashWed), domingoRamos: iso(palm), pascua: iso(easter),
    pentecostes: iso(pentecost), cristoRey: iso(christKing), adviento: iso(advent1),
  },
  dias,
}, null, 2));
console.log("Calendario", YEAR, "generado:", dias.length, "días. Pascua:", iso(easter), "Adviento:", iso(advent1));
