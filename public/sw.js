/* Service worker de EvangelizAndo 2027.
 * - Páginas: red primero, con copia en caché para leer sin conexión.
 * - Recursos estáticos (/_next/static, fuentes, imágenes, íconos): caché primero.
 * Cambia VERSION para forzar la actualización de la caché en una nueva publicación. */
const VERSION = "v1";
const PAGINAS = "evangelizando-paginas-v1";
const ESTATICOS = `evangelizando-estaticos-${VERSION}`;
const PRECARGA = ["/", "/calendario", "/proverbios", "/diario", "/mi-camino", "/manifest.webmanifest", "/icons/icon-192.png"];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(PAGINAS).then((c) => c.addAll(PRECARGA)).catch(() => {}));
  self.skipWaiting();
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((ks) => Promise.all(ks.filter((k) => k.startsWith("evangelizando-estaticos-") && k !== ESTATICOS).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  const estatico = url.pathname.startsWith("/_next/static/") || /\.(?:woff2?|png|jpg|jpeg|webp|svg|ico)$/.test(url.pathname);
  if (estatico) {
    e.respondWith(
      caches.open(ESTATICOS).then(async (c) => {
        const hit = await c.match(req);
        if (hit) return hit;
        const res = await fetch(req);
        if (res.ok) await c.put(req, res.clone());
        return res;
      }),
    );
    return;
  }

  const esPagina = req.mode === "navigate" || req.headers.get("accept")?.includes("text/html");
  const esDatosRSC = url.searchParams.has("_rsc") || req.headers.get("rsc") === "1";
  if (esPagina || esDatosRSC || url.pathname.endsWith(".pdf")) {
    e.respondWith(
      fetch(req)
        .then((res) => {
          if (res.ok && !esDatosRSC) {
            const copia = res.clone(); // clonar antes de entregar la respuesta
            e.waitUntil(caches.open(PAGINAS).then((c) => c.put(req, copia)));
          }
          return res;
        })
        .catch(async () => (await caches.match(req, { ignoreSearch: !esDatosRSC })) || (await caches.match("/")) || Response.error()),
    );
  }
});
