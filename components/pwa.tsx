"use client";

import { useEffect, useState } from "react";
import { CloudDownload, Download, Share, Check, Loader2 } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

let eventoInstalacion: BeforeInstallPromptEvent | null = null;
const oyentes = new Set<() => void>();

export function RegistrarSW() {
  useEffect(() => {
    // Registrar después de la carga para no competir con la hidratación ni con la primera visita
    const registrar = () => navigator.serviceWorker.register("/sw.js").catch(() => {});
    if ("serviceWorker" in navigator && process.env.NODE_ENV === "production") {
      if (document.readyState === "complete") setTimeout(registrar, 1500);
      else window.addEventListener("load", () => setTimeout(registrar, 1500), { once: true });
    }
    const antes = (e: Event) => {
      e.preventDefault();
      eventoInstalacion = e as BeforeInstallPromptEvent;
      oyentes.forEach((o) => o());
    };
    window.addEventListener("beforeinstallprompt", antes);
    return () => window.removeEventListener("beforeinstallprompt", antes);
  }, []);
  return null;
}

export function BotonInstalar() {
  const [, forzar] = useState(0);
  const [ios, setIos] = useState(false);
  const [instalada, setInstalada] = useState(false);
  const [ayuda, setAyuda] = useState(false);
  useEffect(() => {
    const o = () => forzar((n) => n + 1);
    oyentes.add(o);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- detección de plataforma solo en el cliente
    setIos(/iphone|ipad|ipod/i.test(navigator.userAgent));
    setInstalada(matchMedia("(display-mode: standalone)").matches);
    return () => { oyentes.delete(o); };
  }, []);

  if (instalada) {
    return <p className="inline-flex items-center gap-2 text-sm text-lit-verde"><Check className="h-4 w-4" /> Aplicación instalada</p>;
  }
  return (
    <div>
      <button
        type="button"
        onClick={async () => {
          if (eventoInstalacion) {
            await eventoInstalacion.prompt();
            eventoInstalacion = null;
          } else setAyuda((v) => !v);
        }}
        className="inline-flex items-center gap-2 rounded-full bg-marian px-5 py-2.5 text-sm font-medium text-ivory shadow-sm hover:bg-marian-2 dark:bg-gold dark:text-night dark:hover:bg-gold-light"
      >
        <Download className="h-4 w-4" /> Instalar la aplicación
      </button>
      {ayuda && (
        <div className="mt-3 rounded-xl bg-marian/5 p-4 text-sm leading-relaxed dark:bg-white/5">
          {ios ? (
            <p>En iPhone o iPad: abre esta página en Safari, toca <Share className="inline h-4 w-4" aria-label="Compartir" /> <b>Compartir</b> y elige <b>«Agregar a inicio»</b>.</p>
          ) : (
            <p>En Android (Chrome): abre el menú <b>⋮</b> y elige <b>«Instalar aplicación»</b> o <b>«Agregar a pantalla principal»</b>. En computadora, busca el ícono de instalar en la barra de direcciones.</p>
          )}
        </div>
      )}
    </div>
  );
}

/** Guarda en caché todas las páginas publicadas para leerlas sin conexión. */
export function DescargarSinConexion({ rutas, etiqueta }: { rutas: string[]; etiqueta: string }) {
  const [estado, setEstado] = useState<"listo" | "descargando" | "hecho" | "error">("listo");
  const [avance, setAvance] = useState(0);
  const descargar = async () => {
    if (!("caches" in window)) return setEstado("error");
    setEstado("descargando");
    try {
      const cache = await caches.open("evangelizando-paginas-v1");
      let n = 0;
      for (const r of rutas) {
        const res = await fetch(r, { credentials: "same-origin" });
        if (res.ok) await cache.put(r, res.clone());
        n++;
        setAvance(Math.round((n / rutas.length) * 100));
      }
      setEstado("hecho");
    } catch {
      setEstado("error");
    }
  };
  return (
    <div className="space-y-2">
      <button
        type="button"
        onClick={descargar}
        disabled={estado === "descargando"}
        className="inline-flex items-center gap-2 rounded-full border border-marian/20 px-5 py-2.5 text-sm font-medium text-marian hover:bg-marian/5 disabled:opacity-60 dark:border-white/20 dark:text-ivory dark:hover:bg-white/5"
      >
        {estado === "descargando" ? <Loader2 className="h-4 w-4 animate-spin" /> : estado === "hecho" ? <Check className="h-4 w-4 text-lit-verde" /> : <CloudDownload className="h-4 w-4" />}
        {estado === "descargando" ? `Guardando… ${avance}%` : estado === "hecho" ? "Listo para leer sin conexión" : etiqueta}
      </button>
      {estado === "error" && <p className="text-xs text-lit-rojo">No se pudo guardar. Revisa tu conexión e inténtalo de nuevo.</p>}
    </div>
  );
}
