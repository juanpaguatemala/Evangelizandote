# Administración de contenidos

En esta primera fase no hay panel administrativo: todo el contenido vive en archivos JSON dentro de `content/` y se edita en GitHub.

**Flujo general.** Edita el archivo, ejecuta `npm run validar`, haz *commit* y *push*. Vercel publica solo.

Para editar desde el navegador sin instalar nada, abre el archivo en github.com, pulsa el lápiz (*Edit this file*) y luego *Commit changes*. Si el JSON tiene un error, la compilación de Vercel fallará y la versión anterior seguirá en línea. Revisa el registro de Vercel para ver el mensaje del validador.

> **Reglas de estilo que el validador comprueba**
> - Fechas en formato `AAAA-MM-DD`.
> - Citas en nomenclatura católica: coma entre capítulo y versículo, punto entre tramos y punto y coma al cambiar de capítulo. Ejemplos: `Jn 3,16` · `Mt 2,1-12` · `Eclo 24,1-4.8-12` · `Heb 7,25-28; 8,1-6` · `Sal 71`. **Nunca** se usan dos puntos (`Jn 3:16`).
> - Cada día necesita primera lectura y Evangelio, y conviene que tenga salmo.
> - La Sagrada Escritura se copia completa, sin resumir ni modificar.

---

## 1. Agregar un nuevo día

Abre el JSON del mes (por ejemplo `content/2027/02-febrero.json`) y agrega un objeto dentro de `"dias"`. Lo más seguro es copiar un día existente y reemplazar sus valores:

```jsonc
{
  "fecha": "2027-02-01",
  "diaDelAnio": 32,
  "diaSemana": "Lunes",                 // el validador comprueba que coincida con la fecha
  "celebracion": "Feria",
  "tiempoLiturgico": "Tiempo Ordinario",
  "ciclo": "Ciclo B / año I",
  "rango": "feria",                     // solemnidad | fiesta | memoria | memoria-libre | domingo | feria | conmemoracion
  "colorLiturgico": "verde",            // blanco | verde | rojo | morado | rosa | negro
  "imagen": null,                       // o "/images/dias/2027-02-01.jpg"
  "palabra": {
    "traduccion": "Félix Torres Amat (ortografía histórica)",
    "nota": "Texto bíblico según el archivo facilitado para la revista. No es el leccionario oficial de Guatemala.",
    "lecturas": [
      {
        "tipo": "primera",              // primera | salmo | segunda | evangelio | alternativa
        "libro": "Hebreos",
        "cita": "Heb 11,32-40",
        "citaRevista": "Hebreos 11, 32-40",
        "versiculos": [ { "cap": 11, "vers": 32, "texto": "…" } ]
      }
    ]
  },
  "santoral": { "nombre": "…", "imagen": null, "biografia": null, "ensenanzas": null, "virtud": null },
  "meditacion": { "titulo": "…", "texto": "…", "aplicacion": null, "frase": null },
  "formacion": { "tema": "Sacramentos", "titulo": "…", "introduccion": "…", "texto": "…" },
  "encuentro": { "ejercicio": "…", "pregunta": "…", "oracion": "…" },
  "proverbios": null,                   // o { "reto": "id-del-reto", "dia": 1 }
  "revision": []                        // notas internas: aparecen en /acerca y en el validador
}
```

- Los campos en `null` se muestran con un aviso elegante de «se publicará próximamente». Así nunca se inventa contenido.
- Los temas de «Conociendo nuestra fe» son: Jesucristo, Virgen María, Santísima Trinidad, Sacramentos, Espíritu Santo, Dones y carismas, Sagrada Escritura, Iglesia Católica, Oración y Vida comunitaria.
- Los párrafos se separan con una línea en blanco: escribe `\n\n` dentro del texto.

Una fecha que no está en ningún JSON aparece automáticamente como **«Próxima publicación»**.

## 2. Corregir una lectura

1. Busca la fecha en el JSON del mes.
2. Dentro de `palabra.lecturas`, localiza la lectura por su `cita`.
3. Corrige el `texto` del versículo, o agrega o quita objetos `{ "cap", "vers", "texto" }`. Mantén el orden de los versículos.
4. Si cambias el tramo de versículos, actualiza también `cita`.
5. Ejecuta `npm run validar`.

Para cambiar de traducción, actualiza `palabra.traduccion` y `palabra.nota` de ese día. La aplicación muestra siempre la traducción usada.

## 3. Incorporar un nuevo mes

**Opción A: desde el PDF de la revista.** Esta es la vía recomendada si el PDF conserva el mismo diseño del Tomo I.

```bash
pip install pymupdf
npm run extraer -- revista-febrero.pdf content/2027/02-febrero.json content/retos/reto-febrero.json
npm run validar
```

El extractor solo copia lo que está en la revista y deja en `null` lo que falta. Antes de usarlo con otro mes, ajusta en `scripts/extraer-revista.py` el mes (`MONTH`, `MES_NOMBRE`), el reto del mes y las tablas `RANGO` y `COLOR`. Revisa siempre el resultado.

**Opción B: a mano.** Copia `01-enero.json` como `02-febrero.json` y cambia `mes`, `nombre`, `tomo`, `tema`, `portada` y la lista de `dias`.

El nombre del archivo debe ser `MM-mes.json`, en minúsculas y sin tildes: `02-febrero.json`, `03-marzo.json`, etc. La aplicación lo detecta sola.

## 4. Agregar imágenes

- Guarda las imágenes en `public/images/`, en JPG o WebP de menos de 300 KB. Para las imágenes de santos, usa la proporción 3:4.
- Haz referencia a ellas con una ruta que empiece por `/`: `"imagen": "/images/santos/san-juan-bosco.jpg"`.
- **Portada del mes** (imagen grande del inicio): campo `portada` del JSON del mes, con `imagen`, `ancho`, `alto`, `alt` (descripción para lectores de pantalla) y `lema`.
- Usa solo imágenes con derechos de uso. El validador avisa si una imagen referida no existe.

## 5. Publicar una revista

1. Copia el PDF en `public/revistas/`, por ejemplo `evangelizando-2027-tomo-02-febrero.pdf`.
2. Copia la portada en `public/images/`, por ejemplo `portada-tomo-02-febrero-sm.jpg`, de unos 540 × 720 px.
3. Agrega una entrada en `content/revistas.json`:
   ```json
   {
     "id": "2027-02", "tomo": "Tomo II", "mes": "Febrero", "anio": 2027,
     "tema": "…", "descripcion": "…",
     "portada": "/images/portada-tomo-02-febrero-sm.jpg",
     "pdf": "/revistas/evangelizando-2027-tomo-02-febrero.pdf",
     "publicada": true
   }
   ```
   Con `"publicada": false` el tomo queda preparado pero oculto.

GitHub no admite archivos de más de 100 MB. Si un PDF es muy grande, comprímelo o súbelo a un almacenamiento externo y usa su URL completa en `"pdf"`.

## 6. Crear un nuevo reto bíblico

Crea `content/retos/<id>.json`. El reto aparece solo en `/retos`, con su cuadrícula, barra de progreso, páginas por día y reconocimiento descargable.

```jsonc
{
  "id": "salmos-febrero-2027",
  "slug": null,                         // o una ruta corta propia, p. ej. "salmos" (requiere crear app/salmos/ como app/proverbios/)
  "titulo": "Salmos Challenge",
  "lema": "28 salmos para orar",
  "descripcion": "…",
  "libro": "Salmos",
  "abreviatura": "Sal",
  "inicio": "2027-02-01",
  "fin": "2027-02-28",
  "traduccion": "…",
  "textoFuente": "biblia/salmos-torres-amat.json",   // opcional; null si no hay texto completo
  "reconocimiento": "28 salmos del Salterio",
  "versoReconocimiento": { "texto": "…", "cita": "Sal 1,1" },
  "items": [
    { "dia": 1, "fecha": "2027-02-01", "capitulo": 1, "referencia": "Sal 1", "titulo": "…",
      "citasClave": "Sal 1,1-3", "contexto": null, "analisis": "…", "ensenanza": null, "aplicacion": null, "desafio": "…" }
  ]
}
```

- El texto completo del libro (opcional) va en `content/biblia/` con el formato `{ "libro", "traduccion", "edicion", "fuente", "licencia", "numeracion", "capitulos": { "1": { "1": "texto" } } }`. Usa solo traducciones con derechos de uso.
- Para enlazar el reto desde cada día, agrega `"proverbios": { "reto": "<id>", "dia": N }` a cada fecha. El campo conserva el nombre `proverbios` por compatibilidad.

## 7. Actualizar el calendario

`content/2027/calendario.json` contiene los 365 días con tiempo litúrgico, color, rango y celebración. Se calculan con las normas generales del Calendario Romano.

- **Regenerarlo:** `npm run calendario`. Sobrescribe el archivo, así que repite después las correcciones manuales o, mejor, agrégalas en `scripts/generar-calendario.mjs`.
- **Corregir un día a mano:** edita su objeto (`celebracion`, `rango`, `colorLiturgico`, `nota`). Marca `"revisar": false` cuando quede cotejado.
- **Prioridad:** si un día tiene contenido en el JSON del mes, se usan sus datos de celebración, color y rango. El calendario general solo rellena los días sin publicar.
- Celebraciones propias de Guatemala que conviene cotejar con la Conferencia Episcopal de Guatemala:
  - Epifanía;
  - Ascensión;
  - Corpus Christi;
  - Nuestra Señora de Guadalupe;
  - Santiago Apóstol;
  - patronos locales.

---

## Copias de seguridad del contenido

GitHub guarda el historial completo. Para volver a una versión anterior de un archivo, abre su historial (*History*) en github.com, copia la versión anterior y haz *commit*. En Vercel también puedes promover un despliegue anterior desde *Deployments → ⋯ → Promote to Production*.
