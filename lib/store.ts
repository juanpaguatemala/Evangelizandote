"use client";

import { useSyncExternalStore } from "react";

/**
 * Progreso personal guardado SOLO en este dispositivo (localStorage).
 * Nada de esto se envía a ningún servidor.
 *
 * Para sincronizar en el futuro (por ejemplo con Supabase), basta con implementar
 * otro `Adaptador` con los mismos métodos `leer` y `escribir`, y llamar a
 * `usarAdaptador()` al iniciar la aplicación.
 */

export interface EntradaDiario {
  dios: string;
  gracias: string;
  cambiar: string;
  intenciones: string;
  notas: string;
  proposito: string;
  actualizado: string;
}

export interface Favorito {
  id: string;
  tipo: "meditacion" | "versiculo" | "formacion" | "proverbio" | "oracion";
  fecha: string;
  titulo: string;
  texto: string;
  referencia?: string;
  ruta: string;
  guardado: string;
}

export interface Actividad {
  ts: string;
  tipo: "encuentro" | "reto" | "diario" | "favorito" | "lectura";
  fecha: string;
  texto: string;
}

export interface Ajustes {
  tema: "sistema" | "claro" | "oscuro";
  tamano: number; // 0.9 … 1.4
  lectura: boolean;
}

export interface Datos {
  version: 1;
  encuentros: Record<string, string>; // fecha → ISO de cuando se marcó
  lecturas: Record<string, string>; // fecha → ISO (Palabra leída)
  retos: Record<string, Record<string, string>>; // reto → dia → ISO
  diario: Record<string, EntradaDiario>;
  favoritos: Favorito[];
  historial: Actividad[];
  ajustes: Ajustes;
  nombre: string;
}

const CLAVE = "evangelizando-2027:v1";

export const DATOS_INICIALES: Datos = {
  version: 1,
  encuentros: {},
  lecturas: {},
  retos: {},
  diario: {},
  favoritos: [],
  historial: [],
  ajustes: { tema: "sistema", tamano: 1, lectura: false },
  nombre: "",
};

export interface Adaptador {
  leer(): Datos | null;
  escribir(d: Datos): void;
}

const adaptadorLocal: Adaptador = {
  leer() {
    try {
      const raw = window.localStorage.getItem(CLAVE);
      return raw ? (JSON.parse(raw) as Datos) : null;
    } catch {
      return null;
    }
  },
  escribir(d) {
    try {
      window.localStorage.setItem(CLAVE, JSON.stringify(d));
    } catch {
      /* almacenamiento lleno o bloqueado: se mantiene en memoria */
    }
  },
};

let adaptador: Adaptador = adaptadorLocal;
let estado: Datos | null = null;
const oyentes = new Set<() => void>();

export function usarAdaptador(a: Adaptador) {
  adaptador = a;
  estado = null;
  emitir();
}

function normalizar(d: Partial<Datos> | null): Datos {
  return {
    ...DATOS_INICIALES,
    ...(d ?? {}),
    ajustes: { ...DATOS_INICIALES.ajustes, ...(d?.ajustes ?? {}) },
  } as Datos;
}

function obtener(): Datos {
  if (typeof window === "undefined") return DATOS_INICIALES;
  if (!estado) estado = normalizar(adaptador.leer());
  return estado;
}

function emitir() {
  oyentes.forEach((o) => o());
}

export function actualizar(fn: (d: Datos) => Datos) {
  estado = fn(obtener());
  adaptador.escribir(estado);
  emitir();
}

function suscribir(o: () => void) {
  oyentes.add(o);
  const alCambiar = (e: StorageEvent) => {
    if (e.key === CLAVE) {
      estado = null;
      o();
    }
  };
  window.addEventListener("storage", alCambiar);
  return () => {
    oyentes.delete(o);
    window.removeEventListener("storage", alCambiar);
  };
}

export function useDatos(): Datos {
  return useSyncExternalStore(suscribir, obtener, () => DATOS_INICIALES);
}

/** true solo después de hidratar en el cliente (evita parpadeos de datos locales). */
export function useMontado(): boolean {
  return useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );
}

function registrar(d: Datos, a: Omit<Actividad, "ts">): Actividad[] {
  return [{ ...a, ts: new Date().toISOString() }, ...d.historial].slice(0, 300);
}

export const acciones = {
  alternarEncuentro(fecha: string, titulo: string) {
    actualizar((d) => {
      const encuentros = { ...d.encuentros };
      const hecho = Boolean(encuentros[fecha]);
      if (hecho) delete encuentros[fecha];
      else encuentros[fecha] = new Date().toISOString();
      return {
        ...d,
        encuentros,
        historial: hecho ? d.historial : registrar(d, { tipo: "encuentro", fecha, texto: titulo }),
      };
    });
  },
  marcarLectura(fecha: string) {
    actualizar((d) => (d.lecturas[fecha] ? d : { ...d, lecturas: { ...d.lecturas, [fecha]: new Date().toISOString() } }));
  },
  alternarReto(reto: string, dia: number, fecha: string, titulo: string) {
    actualizar((d) => {
      const r = { ...(d.retos[reto] ?? {}) };
      const k = String(dia);
      const hecho = Boolean(r[k]);
      if (hecho) delete r[k];
      else r[k] = new Date().toISOString();
      return {
        ...d,
        retos: { ...d.retos, [reto]: r },
        historial: hecho ? d.historial : registrar(d, { tipo: "reto", fecha, texto: titulo }),
      };
    });
  },
  guardarDiario(fecha: string, cambios: Partial<Omit<EntradaDiario, "actualizado">>) {
    actualizar((d) => {
      const previa = d.diario[fecha];
      const base: Omit<EntradaDiario, "actualizado"> = { dios: "", gracias: "", cambiar: "", intenciones: "", notas: "", proposito: "" };
      const entrada: Omit<EntradaDiario, "actualizado"> = { ...base };
      for (const k of Object.keys(base) as (keyof typeof base)[]) entrada[k] = cambios[k] ?? previa?.[k] ?? "";
      const vacia = Object.values(entrada).every((v) => !v.trim());
      const diario = { ...d.diario };
      if (vacia) delete diario[fecha];
      else diario[fecha] = { ...entrada, actualizado: new Date().toISOString() };
      const yaRegistrado = d.historial.some((h) => h.tipo === "diario" && h.fecha === fecha);
      return {
        ...d,
        diario,
        historial: vacia || yaRegistrado ? d.historial : registrar(d, { tipo: "diario", fecha, texto: "Escribiste en tu diario espiritual" }),
      };
    });
  },
  borrarDiario(fecha: string) {
    actualizar((d) => {
      const diario = { ...d.diario };
      delete diario[fecha];
      return { ...d, diario };
    });
  },
  alternarFavorito(f: Omit<Favorito, "guardado">) {
    actualizar((d) => {
      const existe = d.favoritos.some((x) => x.id === f.id);
      return {
        ...d,
        favoritos: existe ? d.favoritos.filter((x) => x.id !== f.id) : [{ ...f, guardado: new Date().toISOString() }, ...d.favoritos],
        historial: existe ? d.historial : registrar(d, { tipo: "favorito", fecha: f.fecha, texto: f.titulo }),
      };
    });
  },
  ajustes(parcial: Partial<Ajustes>) {
    actualizar((d) => ({ ...d, ajustes: { ...d.ajustes, ...parcial } }));
  },
  nombre(nombre: string) {
    actualizar((d) => ({ ...d, nombre }));
  },
  importar(json: string): { ok: boolean; mensaje: string } {
    try {
      const datos = JSON.parse(json);
      const d = datos?.datos ?? datos;
      if (!d || d.version !== 1 || typeof d.encuentros !== "object") {
        return { ok: false, mensaje: "El archivo no es un respaldo válido de EvangelizAndo 2027." };
      }
      actualizar(() => normalizar(d));
      return { ok: true, mensaje: "Respaldo importado correctamente." };
    } catch {
      return { ok: false, mensaje: "No se pudo leer el archivo." };
    }
  },
  borrarTodo() {
    actualizar(() => ({ ...DATOS_INICIALES }));
  },
};

export function exportarRespaldo(d: Datos) {
  const contenido = JSON.stringify({ app: "EvangelizAndo 2027", exportado: new Date().toISOString(), datos: d }, null, 2);
  descargar(contenido, `evangelizando-2027-respaldo-${new Date().toISOString().slice(0, 10)}.json`, "application/json");
}

export function descargar(contenido: string | Blob, nombre: string, tipo = "text/plain") {
  const blob = typeof contenido === "string" ? new Blob([contenido], { type: `${tipo};charset=utf-8` }) : contenido;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nombre;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
