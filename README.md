# EvangelizAndo 2027

**365 días caminando con Cristo** · Edición especial del Año Santo Jubilar Jacobeo 2027 · Guatemala

EvangelizAndo 2027 es una aplicación web católica (PWA instalable) que acompaña la revista mensual impresa y digital del mismo nombre. Cada día del año ofrece:

- la Palabra de Dios;
- el santoral;
- la meditación;
- la formación católica;
- un ejercicio espiritual y una oración;
- el diario espiritual personal.

Además incluye el Proverbios Challenge, la sección «Peregrinos de la fe» del Año Jacobeo, el calendario litúrgico y la biblioteca de la revista.

---

## Tecnologías

| | |
|---|---|
| Framework | Next.js 16 (App Router) + React 19 |
| Lenguaje | TypeScript |
| Estilos | Tailwind CSS 4 |
| Íconos | Lucide |
| Tipografías | Cormorant Garamond (títulos), EB Garamond (Escritura), Inter (interfaz), autoalojadas con Fontsource |
| Contenido | Archivos JSON en `content/` |
| Progreso personal | `localStorage` (sin registro, sin servidor) |
| Sin conexión | Service Worker propio (`public/sw.js`) + manifiesto PWA |
| Despliegue | GitHub → Vercel |

Todas las páginas se generan como HTML estático al compilar: 365 días, 31 capítulos del reto y las secciones fijas.

---

## Puesta en marcha

Requisitos: **Node.js 20.9 o superior** y npm. Para usar el extractor de la revista también necesitas Python 3 con `pymupdf` (`pip install pymupdf`).

```bash
git clone https://github.com/<usuario>/evangelizando-2027.git
cd evangelizando-2027
npm install
npm run dev          # http://localhost:3000
```

### Comandos

| Comando | Para qué sirve |
|---|---|
| `npm run dev` | Servidor de desarrollo con recarga automática |
| `npm run validar` | Revisa todo el contenido JSON (fechas duplicadas, campos faltantes, citas mal escritas, archivos inexistentes) |
| `npm run validar -- --detalle` | Igual, mostrando todas las advertencias |
| `npm run build` | **Valida el contenido** y compila la versión de producción. Si el contenido tiene errores, no compila |
| `npm start` | Sirve la versión compilada (después de `npm run build`) |
| `npm run lint` | Revisión de código con ESLint |
| `npm run typecheck` | Comprobación de tipos de TypeScript |
| `npm run calendario` | Regenera `content/2027/calendario.json` |
| `npm run extraer -- revista.pdf content/2027/MM-mes.json content/retos/reto.json` | Extrae el contenido de una revista en PDF a JSON |

### Probar una fecha concreta

La pantalla principal usa la fecha de Guatemala (America/Guatemala). Para ver cómo se verá un día concreto, agrega `?hoy=AAAA-MM-DD` a la dirección, por ejemplo `http://localhost:3000/?hoy=2027-01-06`.

---

## Estructura

```
evangelizando-2027/
├── app/                      Páginas (App Router)
│   ├── page.tsx              Inicio: hoy, cuenta regresiva antes de 2027
│   ├── dia/[fecha]/          Contenido de cada día (365 páginas)
│   ├── calendario/           Calendario litúrgico de los 12 meses
│   ├── proverbios/           Proverbios Challenge y sus 31 capítulos
│   ├── retos/                Retos bíblicos (módulo reutilizable)
│   ├── jacobeo/              «Peregrinos de la fe» y pasaporte espiritual
│   ├── diario/               Diario espiritual
│   ├── favoritos/            Favoritos
│   ├── mi-camino/            Progreso, historial, preferencias, respaldo
│   ├── revista/              Biblioteca digital
│   └── acerca/               Créditos y estado editorial
├── components/               Componentes visuales
├── content/                  ← TODO el contenido editorial
│   ├── 2027/
│   │   ├── 01-enero.json     Un archivo por mes
│   │   └── calendario.json   Calendario litúrgico general del año
│   ├── retos/                Un archivo por reto bíblico
│   ├── biblia/               Textos bíblicos completos (Proverbios, Torres Amat)
│   ├── revistas.json         Tomos de la biblioteca
│   └── jacobeo.json          Textos de «Peregrinos de la fe»
├── lib/                      Lectura de contenido, fechas, almacenamiento local
├── types/                    Tipos de datos del contenido
├── scripts/                  Validador, generador de calendario, extractor de la revista
├── public/                   Imágenes, revistas PDF, íconos, manifiesto y service worker
└── docs/                     Guías de administración y revisión editorial
```

**El contenido está separado del código.** Para publicar un mes nuevo basta con agregar `content/2027/02-febrero.json`. La aplicación lo detecta sola al compilar y no hay que tocar componentes. Las guías paso a paso están en [`docs/ADMINISTRACION.md`](docs/ADMINISTRACION.md).

---

## Despliegue en Vercel

1. **Crea el repositorio en GitHub** y sube el código:
   ```bash
   git init && git add . && git commit -m "EvangelizAndo 2027: primera versión"
   git branch -M main
   git remote add origin https://github.com/<usuario>/evangelizando-2027.git
   git push -u origin main
   ```
2. **Conecta GitHub con Vercel.** Entra en [vercel.com/new](https://vercel.com/new), elige *Import Git Repository* y selecciona `evangelizando-2027`. Vercel detecta Next.js automáticamente: no cambies los comandos de compilación.
3. **Variable de entorno (recomendada):** `NEXT_PUBLIC_SITE_URL` = la dirección final, por ejemplo `https://evangelizando2027.com`. Se usa en Open Graph, `sitemap.xml` y `robots.txt`.
4. **Despliegue automático.** Cada `git push` a `main` publica una versión nueva. Si el validador encuentra errores en el contenido, la compilación falla y la versión anterior sigue en línea.
5. **Dominio personalizado.** En Vercel, abre *Project → Settings → Domains* y agrega el dominio. Vercel muestra en esa misma pantalla los registros DNS exactos que debes crear en tu proveedor de dominio: normalmente un registro `A` para el dominio raíz y un `CNAME` para `www` o para un subdominio. Cuando el dominio aparezca como verificado, actualiza `NEXT_PUBLIC_SITE_URL` y vuelve a desplegar.
6. **Actualización mensual.** Agrega el JSON del mes, la portada y el PDF, y ejecuta `npm run validar`. Después haz *commit* y *push*. Consulta [`docs/ADMINISTRACION.md`](docs/ADMINISTRACION.md).

---

## Privacidad

- El diario, los favoritos, el progreso y las preferencias se guardan **solo en el navegador del usuario** (`localStorage`, clave `evangelizando-2027:v1`).
- La aplicación no envía datos personales a ningún servicio y no usa analítica ni cookies de terceros.
- En *Mi camino* el usuario puede **exportar** un respaldo (JSON), **importarlo** en otro dispositivo y **borrar** todos sus datos.
- La aplicación advierte que borrar los datos del navegador elimina el progreso.

### Sincronización futura (Supabase)

Todo el acceso al almacenamiento pasa por `lib/store.ts`, que usa un *adaptador* con dos métodos, `leer()` y `escribir(datos)`. Para sincronizar entre dispositivos:

1. Crea un adaptador que lea y escriba en una tabla de Supabase por usuario, y que también mantenga la copia local para seguir funcionando sin conexión.
2. Llámalo con `usarAdaptador(miAdaptador)` después de iniciar sesión.

El formato de los datos (`Datos`, versión 1) es el mismo del respaldo exportado.

---

## Fuentes y estado editorial

- **Lecturas del día:** las trae la revista *EvangelizAndo 2027, Tomo I – Enero*, en la traducción atribuida a Félix Torres Amat, con su ortografía histórica y la numeración de la Vulgata. **No es el leccionario oficial de Guatemala**, y la aplicación lo indica en cada día.
- **Proverbios completo:** Torres Amat, edición de Barcelona (Montaner y Simón, 1883-1884), licencia CC0, tomado de [emendatio.reverdin.eu](https://emendatio.reverdin.eu/).
- **Meditaciones, formación y ejercicios:** textos de la revista, sin modificaciones.
- **Aprobación eclesiástica:** la revista no declara ninguna. La revisión doctrinal está pendiente.

Lo que falta o requiere revisión está en [`docs/REVISION.md`](docs/REVISION.md) y en la página `/acerca` de la aplicación.
