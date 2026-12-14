#!/usr/bin/env python3
"""
Extrae el contenido editorial de la revista mensual de EvangelizAndo 2027 (PDF)
y genera el JSON del mes para la aplicación.

Uso:
  python3 scripts/extraer-revista.py revista.pdf content/2027/01-enero.json content/retos/proverbios-enero-2027.json

Requiere: pip install pymupdf
Este script NO inventa contenido: solo copia lo que está en la revista y deja
en null lo que no existe, agregando avisos en el campo "revision".
"""
import json
import re
import sys
from datetime import date

import pymupdf

PDF, OUT_MES, OUT_RETO = sys.argv[1], sys.argv[2], sys.argv[3]
YEAR, MONTH = 2027, 1
MES_NOMBRE = "enero"

LIBROS = {
    "Génesis": "Gn", "Éxodo": "Ex", "Levítico": "Lv", "Números": "Nm", "Deuteronomio": "Dt",
    "Josué": "Jos", "Jueces": "Jue", "Rut": "Rut", "1 Samuel": "1 Sam", "2 Samuel": "2 Sam",
    "1 Reyes": "1 Re", "2 Reyes": "2 Re", "Isaías": "Is", "Jeremías": "Jr", "Ezequiel": "Ez",
    "Daniel": "Dn", "Oseas": "Os", "Joel": "Jl", "Amós": "Am", "Jonás": "Jon", "Miqueas": "Miq",
    "Sofonías": "Sof", "Zacarías": "Zac", "Malaquías": "Mal", "Salmos": "Sal", "Proverbios": "Prov",
    "Eclesiástico": "Eclo", "Sabiduría": "Sab", "Eclesiastés": "Ecl", "Cantar de los Cantares": "Cant",
    "Job": "Job", "Mateo": "Mt", "Marcos": "Mc", "Lucas": "Lc", "Juan": "Jn", "Hechos": "Hch",
    "Romanos": "Rom", "1 Corintios": "1 Cor", "2 Corintios": "2 Cor", "Gálatas": "Gál",
    "Efesios": "Ef", "Filipenses": "Flp", "Colosenses": "Col", "1 Tesalonicenses": "1 Tes",
    "2 Tesalonicenses": "2 Tes", "1 Timoteo": "1 Tim", "2 Timoteo": "2 Tim", "Tito": "Tit",
    "Filemón": "Flm", "Hebreos": "Heb", "Santiago": "Sant", "1 Pedro": "1 Pe", "2 Pedro": "2 Pe",
    "1 Juan": "1 Jn", "2 Juan": "2 Jn", "3 Juan": "3 Jn", "Judas": "Jds", "Apocalipsis": "Ap",
}
EVANGELIOS = {"Mateo", "Marcos", "Lucas", "Juan"}
LIBRO_RE = "|".join(sorted((re.escape(k) for k in LIBROS), key=len, reverse=True))
HEAD_RE = re.compile(rf"^({LIBRO_RE}) (\d+)(?:, ?(.+?))?( \(alternativa\))?$")
VERSE_RE = re.compile(r"^(\d+),(\d+)(?:\s+(.*))?$")

doc = pymupdf.open(PDF)


def page_lines(page):
    """Líneas de la página en orden de lectura (columna izquierda y luego derecha)."""
    out = []
    w = page.rect.width
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            text = "".join(s["text"] for s in l["spans"]).strip()
            if not text:
                continue
            s0 = l["spans"][0]
            x0, y0 = l["bbox"][0], l["bbox"][1]
            out.append({
                "text": re.sub(r"\s+", " ", text),
                "size": round(s0["size"]),
                "font": s0["font"],
                "x": x0, "y": y0,
                "col": 0 if x0 < w / 2 - 10 else 1,
            })
    # quitar cabecera y pie
    out = [l for l in out if 40 < l["y"] < 800]
    out.sort(key=lambda l: (l["col"], round(l["y"])))
    return out


def header_of(page):
    for b in page.get_text("dict")["blocks"]:
        for l in b.get("lines", []):
            t = "".join(s["text"] for s in l["spans"]).strip()
            if l["bbox"][1] < 40 and l["bbox"][0] > 250 and t:
                return t
    return ""


# --- Clasificar páginas por día --------------------------------------------
pages = {"liturgia": {}, "meditacion": {}, "proverbios": {}}
current = None
for i, p in enumerate(doc):
    h = header_of(p)
    lines = page_lines(p)
    if not lines:
        continue
    first = lines[0]["text"]
    m = re.match(r"^(\d\d) (?:/|DE) ENERO$", first)
    md = re.match(r"^DÍA (\d\d) / PROVERBIOS (\d+)$", first)
    if h.startswith("LITURGIA"):
        d = int(m.group(1))
        pages["liturgia"].setdefault(d, []).extend(lines[1:])
    elif h.startswith("MEDITACIÓN"):
        pages["meditacion"][int(m.group(1))] = lines[1:]
    elif h.startswith("PROVERBIOS") and md:
        pages["proverbios"][int(md.group(1))] = (int(md.group(2)), lines[1:])


def parse_rango(cap, spec):
    """'22-27' / '1-4,8-12' / '25-28 – 8, 1-6' -> lista de (cap, v_ini, v_fin)."""
    if not spec:
        return [(int(cap), 1, 999)]
    res = []
    parts = re.split(r"\s*[–—]\s*", spec)
    c = int(cap)
    for k, part in enumerate(parts):
        mm = re.match(r"^(\d+), ?(.+)$", part.strip())
        if k > 0 and mm:
            c = int(mm.group(1))
            part = mm.group(2)
        for seg in part.split(","):
            seg = seg.strip().rstrip(".")
            if not seg:
                continue
            a, _, b = seg.partition("-")
            a = int(re.sub(r"\D", "", a))
            b = int(re.sub(r"\D", "", b)) if b else a
            res.append((c, a, b))
    return res


def cita_catolica(libro, cap, spec):
    abbr = LIBROS[libro]
    if not spec:
        return f"{abbr} {cap}"
    # Nomenclatura católica: coma entre capítulo y versículo, punto entre
    # tramos del mismo capítulo y punto y coma al cambiar de capítulo.
    partes = re.split(r"\s*[–—]\s*", spec)
    out = [f"{cap},{partes[0].replace(' ', '').replace(',', '.')}"]
    for p in partes[1:]:
        c, _, vs = p.replace(" ", "").partition(",")
        out.append(f"{c},{vs.replace(',', '.')}")
    return f"{abbr} " + "; ".join(out)


def parse_liturgia(d, lines):
    texts = [l["text"] for l in lines]
    # cabecera del día
    celebracion = texts[0]
    meta = texts[1]
    mm = re.match(r"^(\w+) (\d+) de enero • (.+)$", meta)
    dia_semana, tiempo_raw = mm.group(1), mm.group(3)
    tiempo, _, ciclo = tiempo_raw.partition(" · ")
    heads, items = [], []  # items: ('H', idx) | ('V', cap, vers, text)
    for t in texts[2:]:
        hm = HEAD_RE.match(t)
        vm = VERSE_RE.match(t)
        if hm and not vm:
            libro, cap, spec, alt = hm.groups()
            heads.append({
                "libro": libro, "cap": int(cap), "spec": spec, "alternativa": bool(alt),
                "rangos": parse_rango(cap, spec), "versiculos": [], "orden": None,
                "original": t.replace(" (alternativa)", ""),
            })
            items.append(("H", len(heads) - 1))
        elif vm:
            items.append(["V", int(vm.group(1)), int(vm.group(2)), vm.group(3) or ""])
        else:
            if items and items[-1][0] == "V":
                items[-1][3] += " " + t
            else:
                raise SystemExit(f"Día {d}: línea sin ubicar: {t!r}")

    def fits(h, c, v):
        return any(rc == c and a <= v <= b for rc, a, b in h["rangos"])

    cur = None
    seq = 0
    for it in items:
        if it[0] == "H":
            cur = it[1]
            continue
        _, c, v, txt = it
        h = heads[cur] if cur is not None else None
        ok = h is not None and fits(h, c, v) and (
            not h["versiculos"] or (c, v) > (h["versiculos"][-1]["cap"], h["versiculos"][-1]["vers"]))
        if not ok:
            cand = [i for i, hh in enumerate(heads) if fits(hh, c, v) and (
                not hh["versiculos"] or (c, v) > (hh["versiculos"][-1]["cap"], hh["versiculos"][-1]["vers"]))]
            if not cand:
                raise SystemExit(f"Día {d}: versículo {c},{v} sin lectura")
            cur = cand[0]
            h = heads[cur]
        if h["orden"] is None:
            h["orden"] = seq
            seq += 1
        txt = re.sub(r"(\w)- (\w)", r"\1\2", txt)
        h["versiculos"].append({"cap": c, "vers": v, "texto": txt.strip()})

    principales = [h for h in heads if not h["alternativa"]]
    principales.sort(key=lambda h: h["orden"])
    gospel = [h for h in principales if h["libro"] in EVANGELIOS][-1]
    gospel["tipo"] = "evangelio"
    resto = [h for h in principales if h is not gospel]
    salmo = next((h for h in resto if h["libro"] == "Salmos"), None) or next(
        (h for h in resto if h["libro"] in EVANGELIOS), None)
    salmo["tipo"] = "salmo"
    lect = [h for h in resto if h is not salmo]
    for k, h in enumerate(lect):
        h["tipo"] = "primera" if k == 0 else "segunda"
    for h in heads:
        if h["alternativa"]:
            h["tipo"] = "alternativa"
    orden_tipo = {"primera": 0, "salmo": 1, "segunda": 2, "evangelio": 3, "alternativa": 4}
    heads.sort(key=lambda h: (orden_tipo[h["tipo"]], h["orden"] or 0))
    revision = []
    lecturas = []
    for h in heads:
        if not h["versiculos"]:
            revision.append(f"La lectura {h['original']} no tiene texto en la revista.")
        if h["tipo"] == "alternativa":
            # ¿a qué lectura sustituye?
            pass
        lecturas.append({
            "tipo": h["tipo"],
            "libro": h["libro"],
            "cita": cita_catolica(h["libro"], h["cap"], h["spec"]),
            "citaRevista": h["original"],
            "versiculos": h["versiculos"],
        })
        # completitud del rango
        if h["spec"]:
            esperados = sum(b - a + 1 for _, a, b in h["rangos"])
            if len(h["versiculos"]) != esperados:
                revision.append(
                    f"{h['original']}: la revista trae {len(h['versiculos'])} versículos y la cita indica {esperados}.")
    return {
        "celebracion": celebracion, "diaSemana": dia_semana,
        "tiempoLiturgico": tiempo, "ciclo": ciclo or None,
        "lecturas": lecturas, "revision": revision,
    }


def split_sections(lines, labels):
    """Divide las líneas en secciones por etiqueta (Lato-Bold 9pt en mayúsculas)."""
    secs = {"_": []}
    cur = "_"
    for l in lines:
        if l["text"] in labels:
            cur = l["text"]
            secs[cur] = []
        else:
            secs[cur].append(l)
    return secs


def join(ls):
    t = " ".join(l["text"] for l in ls)
    t = re.sub(r"(\w)- (\w)", r"\1\2", t)
    return re.sub(r"\s+", " ", t).strip()


def split_title_body(text):
    """El título de la meditación viene pegado al texto: 'Ven y verás Los discípulos...'"""
    words = text.split(" ")
    for i in range(1, len(words)):
        if words[i][:1].isupper() or words[i][:1] in "¿¡«":
            return " ".join(words[:i]), " ".join(words[i:])
    return None, text


TEMAS = [
    ("Virgen María", ["maría", "ave maría", "magnificat"]),
    ("Santísima Trinidad", ["trinidad"]),
    ("Espíritu Santo", ["espíritu santo"]),
    ("Dones y carismas", ["don de", "el don", "temor de dios", "carisma", "frutos del espíritu"]),
    ("Sacramentos", ["bautismo", "confirmación", "eucaristía", "reconciliación", "unción", "orden sacerdotal", "matrimonio", "gracia"]),
    ("Sagrada Escritura", ["escritura", "biblia"]),
    ("Oración", ["oración", "padre nuestro"]),
    ("Vida comunitaria", ["comunidad", "retiro", "vida cotidiana"]),
    ("Iglesia Católica", ["iglesia", "católic", "creemos", "evangelio"]),
    ("Jesucristo", ["jesús", "cristo", "hijo de dios"]),
]


def tema_de(titulo):
    t = titulo.lower()
    if "magnificat" in t or "ave maría" in t:
        return "Oración"
    for tema, kws in TEMAS:
        if any(k in t for k in kws):
            return tema
    return "Iglesia Católica"


def parse_meditacion(d, lines):
    secs = split_sections(lines, {"MEDITACIÓN DEL EVANGELIO", "CONOCIENDO NUESTRA FE", "PARA REFLEXIONAR"})
    encabezado = join(secs["_"])
    med = join(secs["MEDITACIÓN DEL EVANGELIO"])
    titulo, cuerpo = split_title_body(med)
    fe = secs["CONOCIENDO NUESTRA FE"]
    intro = [l for l in fe if l["size"] == 12 and l["y"] < min((x["y"] for x in fe if x["size"] >= 18), default=9999)]
    tit = [l for l in fe if l["size"] >= 18]
    body = [l for l in fe if l["size"] == 12 and l not in intro]
    ft = join(tit)
    return {
        "encabezado": encabezado,
        "meditacion": {"titulo": titulo, "texto": cuerpo, "aplicacion": None, "frase": None},
        "formacion": {
            "tema": tema_de(ft), "titulo": ft,
            "introduccion": join(intro), "texto": join(body),
        },
        "pregunta": join(secs["PARA REFLEXIONAR"]),
    }


def parse_proverbios(d, cap, lines):
    secs = split_sections(lines, {"DESAFÍO PRÁCTICO", "EJERCICIO ESPIRITUAL", "OREMOS", "MI DIARIO ESPIRITUAL"})
    head = secs["_"]
    titulo = join([l for l in head if l["size"] >= 20])
    refs = join([l for l in head if l["size"] == 11])
    analisis = join([l for l in head if l["size"] == 13])
    return {
        "capitulo": cap, "titulo": titulo, "citas": refs.replace("Prov ", "Prov ").strip(),
        "analisis": analisis, "desafio": join(secs["DESAFÍO PRÁCTICO"]),
        "ejercicio": join(secs["EJERCICIO ESPIRITUAL"]), "oracion": join(secs["OREMOS"]),
    }


# --- Calendario: rango y color litúrgico (calculado, sujeto a revisión) ----
RANGO = {
    1: "solemnidad", 6: "solemnidad", 10: "fiesta", 25: "fiesta",
    2: "memoria", 21: "memoria", 26: "memoria", 28: "memoria",
}
COLOR = {21: "rojo", 20: "verde", 25: "blanco", 26: "blanco", 28: "blanco"}

dias = []
reto_items = []
avisos_generales = []
for d in range(1, 32):
    f = date(YEAR, MONTH, d)
    lit = parse_liturgia(d, pages["liturgia"][d])
    med = parse_meditacion(d, pages["meditacion"][d])
    cap, prov_lines = pages["proverbios"][d]
    prov = parse_proverbios(d, cap, prov_lines)
    domingo = f.weekday() == 6
    rango = RANGO.get(d, "domingo" if domingo else "memoria-libre")
    if domingo and d not in (10,):
        rango = "domingo"
    navidad = lit["tiempoLiturgico"] == "Tiempo de Navidad"
    color = COLOR.get(d, "blanco" if navidad else "verde")
    revision = list(lit["revision"])
    if domingo and d in (3, 17, 24, 31):
        revision.append(
            f"El {d} de enero de 2027 es domingo; la revista nombra «{lit['celebracion']}» como celebración. "
            "Verificar con el calendario litúrgico de la Conferencia Episcopal de Guatemala.")
    if d in (3, 6):
        revision.append("Verificar la fecha de la Epifanía en Guatemala (6 de enero o domingo 3 de enero).")
    reto_items.append({
        "dia": d, "fecha": f.isoformat(), "capitulo": cap,
        "referencia": f"Prov {cap}", "titulo": prov["titulo"], "citasClave": prov["citas"],
        "contexto": None, "analisis": prov["analisis"], "ensenanza": None, "aplicacion": None,
        "desafio": prov["desafio"],
    })
    dias.append({
        "fecha": f.isoformat(),
        "diaDelAnio": f.timetuple().tm_yday,
        "diaSemana": lit["diaSemana"],
        "celebracion": lit["celebracion"],
        "tiempoLiturgico": lit["tiempoLiturgico"],
        "ciclo": lit["ciclo"],
        "rango": rango,
        "colorLiturgico": color,
        "imagen": None,
        "palabra": {
            "traduccion": "Félix Torres Amat (ortografía histórica)",
            "nota": "Texto bíblico según el archivo facilitado para la revista. No es el leccionario oficial de Guatemala.",
            "lecturas": lit["lecturas"],
        },
        "santoral": {
            "nombre": lit["celebracion"], "imagen": None, "biografia": None,
            "ensenanzas": None, "virtud": None,
        },
        "meditacion": med["meditacion"],
        "formacion": med["formacion"],
        "encuentro": {
            "ejercicio": prov["ejercicio"],
            "pregunta": med["pregunta"],
            "oracion": prov["oracion"],
        },
        "proverbios": {"reto": "proverbios-enero-2027", "dia": d},
        "revision": revision,
    })

mes = {
    "anio": YEAR, "mes": MONTH, "nombre": "Enero",
    "tomo": "Tomo I", "tema": "Dios nos llama a caminar",
    "portada": {"imagen": "/images/hero-enero-maria.jpg", "ancho": 533, "alto": 600,
                "alt": "Arte sacro: la Virgen María sostiene al Niño Jesús dormido",
                "lema": "Comenzamos el año de la mano de María"},
    "fuente": "Revista EvangelizAndo 2027 — Tomo I, Enero",
    "estadoEditorial": {
        "aprobacionEclesiastica": False,
        "nota": "Calendario particular y revisión doctrinal pendientes. No se declara aprobación eclesiástica.",
        "pendientes": [
            "Santoral: la revista no incluye biografías, enseñanzas ni virtudes de los santos.",
            "Meditación: la revista no incluye una aplicación a la vida cotidiana separada ni una frase destacada.",
            "Imágenes religiosas por día: la revista no incluye imágenes interiores.",
            "Color litúrgico y rango de cada celebración: calculados según las normas generales; verificar.",
        ],
    },
    "dias": dias,
}
reto = {
    "id": "proverbios-enero-2027",
    "slug": "proverbios",
    "titulo": "Proverbios Challenge",
    "lema": "31 capítulos, 31 días de sabiduría",
    "descripcion": "Un capítulo cada día. Marca tu avance y vuelve a las enseñanzas que más necesitas poner en práctica.",
    "libro": "Proverbios",
    "abreviatura": "Prov",
    "inicio": "2027-01-01", "fin": "2027-01-31",
    "traduccion": "Félix Torres Amat (edición de 1884, ortografía histórica). Texto en dominio público (CC0) tomado de emendatio.reverdin.eu.",
    "textoFuente": "biblia/proverbios-torres-amat.json",
    "reconocimiento": "31 capítulos del libro de Proverbios",
    "versoReconocimiento": {"texto": "El temor del Señor es el principio de la sabiduría", "cita": "Prov 1,7"},
    "items": reto_items,
}
json.dump(mes, open(OUT_MES, "w"), ensure_ascii=False, indent=2)
json.dump(reto, open(OUT_RETO, "w"), ensure_ascii=False, indent=2)
print("ok", len(dias), "días")
for x in dias:
    for r in x["revision"]:
        print(x["fecha"], r)
