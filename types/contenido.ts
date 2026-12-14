export type ColorLiturgico = "blanco" | "verde" | "rojo" | "morado" | "rosa" | "negro";
export type Rango = "solemnidad" | "fiesta" | "memoria" | "memoria-libre" | "domingo" | "feria" | "conmemoracion";
export type TipoLectura = "primera" | "salmo" | "segunda" | "evangelio" | "alternativa";

export interface Versiculo {
  cap: number;
  vers: number;
  texto: string;
}

export interface Lectura {
  tipo: TipoLectura;
  libro: string;
  /** Cita en nomenclatura católica: «Jn 1,1-18» */
  cita: string;
  /** Cita tal como aparece en la revista */
  citaRevista: string;
  versiculos: Versiculo[];
}

export interface DiaContenido {
  fecha: string; // AAAA-MM-DD
  diaDelAnio: number;
  diaSemana: string;
  celebracion: string;
  tiempoLiturgico: string;
  ciclo: string | null;
  rango: Rango;
  colorLiturgico: ColorLiturgico;
  imagen: string | null;
  palabra: {
    traduccion: string;
    nota: string;
    lecturas: Lectura[];
  };
  santoral: {
    nombre: string;
    imagen: string | null;
    biografia: string | null;
    ensenanzas: string | null;
    virtud: string | null;
  };
  meditacion: {
    titulo: string | null;
    texto: string;
    aplicacion: string | null;
    frase: string | null;
  };
  formacion: {
    tema: string;
    titulo: string;
    introduccion: string;
    texto: string;
  };
  encuentro: {
    ejercicio: string;
    pregunta: string;
    oracion: string;
  };
  proverbios: { reto: string; dia: number } | null;
  revision: string[];
}

export interface PortadaMes {
  imagen: string;
  ancho: number;
  alto: number;
  alt: string;
  lema: string;
}

export interface MesContenido {
  anio: number;
  mes: number;
  nombre: string;
  tomo: string;
  tema: string;
  portada: PortadaMes | null;
  fuente: string;
  estadoEditorial: {
    aprobacionEclesiastica: boolean;
    nota: string;
    pendientes: string[];
  };
  dias: DiaContenido[];
}

export interface DiaCalendario {
  fecha: string;
  diaSemana: string;
  tiempoLiturgico: string;
  ciclo: string;
  celebracion: string | null;
  rango: Rango;
  colorLiturgico: ColorLiturgico;
  nota: string | null;
  revisar: boolean;
}

/** Resumen ligero de un día, apto para enviar al cliente (inicio, calendario). */
export interface DiaResumen {
  fecha: string;
  diaDelAnio: number;
  diaSemana: string;
  celebracion: string | null;
  tiempoLiturgico: string;
  ciclo: string | null;
  rango: Rango;
  colorLiturgico: ColorLiturgico;
  disponible: boolean;
  tituloMeditacion: string | null;
  evangelio: string | null;
  nota: string | null;
}

export interface RetoItem {
  dia: number;
  fecha: string;
  capitulo: number;
  referencia: string;
  titulo: string;
  citasClave: string;
  contexto: string | null;
  analisis: string;
  ensenanza: string | null;
  aplicacion: string | null;
  desafio: string;
}

export interface Reto {
  id: string;
  slug?: string;
  titulo: string;
  lema: string;
  descripcion: string;
  libro: string;
  abreviatura: string;
  inicio: string;
  fin: string;
  traduccion: string;
  textoFuente: string | null;
  reconocimiento: string;
  versoReconocimiento?: { texto: string; cita: string };
  items: RetoItem[];
}

export interface LibroBiblico {
  libro: string;
  traduccion: string;
  edicion: string;
  fuente: string;
  licencia: string;
  numeracion: string;
  /** capítulo → versículo → texto */
  capitulos: Record<string, Record<string, string>>;
}

export interface Revista {
  id: string;
  tomo: string;
  mes: string;
  anio: number;
  tema: string;
  descripcion: string;
  portada: string;
  pdf: string;
  publicada: boolean;
}
