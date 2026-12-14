import Link from "next/link";

export function Cruz({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 32" aria-hidden className={className}>
      <path d="M10.5 0h3v9h8v3h-8v20h-3V12h-8V9h8z" fill="currentColor" />
    </svg>
  );
}

export function Concha({ className = "" }: { className?: string }) {
  return (
    <svg viewBox="0 0 48 40" aria-hidden className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
      <path d="M24 38 4 14a22 22 0 0 1 40 0L24 38Z" fill="currentColor" fillOpacity=".12" />
      <path d="M24 38 12 6M24 38 18 3.5M24 38V3M24 38 30 3.5M24 38 36 6M24 38 7 9.5M24 38 41 9.5" />
      <path d="M19 36h10" />
    </svg>
  );
}

export function Logo({ compacto = false }: { compacto?: boolean }) {
  return (
    <Link href="/" className="group inline-flex items-end gap-1.5 leading-none" aria-label="EvangelizAndo 2027, ir al inicio">
      <span className="relative font-display text-[1.6rem] font-bold tracking-tight text-marian dark:text-ivory sm:text-[1.85rem]">
        Evangeliz<span className="relative">A<Cruz className="absolute -top-3 left-1/2 h-3 w-2.5 -translate-x-1/2 text-gold" /></span>ndo
      </span>
      {!compacto && (
        <span className="mb-[3px] font-display text-lg font-bold text-gold sm:text-xl">2027</span>
      )}
    </Link>
  );
}

const COLORES: Record<string, string> = {
  blanco: "bg-lit-blanco ring-1 ring-gold/50",
  verde: "bg-lit-verde",
  rojo: "bg-lit-rojo",
  morado: "bg-lit-morado",
  rosa: "bg-lit-rosa",
  negro: "bg-lit-negro",
};
const NOMBRE_COLOR: Record<string, string> = {
  blanco: "Blanco", verde: "Verde", rojo: "Rojo", morado: "Morado", rosa: "Rosa", negro: "Negro",
};

export function PuntoLiturgico({ color, className = "h-2.5 w-2.5" }: { color: string; className?: string }) {
  return <span aria-hidden className={`inline-block shrink-0 rounded-full ${COLORES[color] ?? "bg-gray-300"} ${className}`} />;
}

export function ColorLiturgico({ color }: { color: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <PuntoLiturgico color={color} />
      <span>Color {NOMBRE_COLOR[color]?.toLowerCase() ?? color}</span>
    </span>
  );
}

export const RANGO_TEXTO: Record<string, string> = {
  solemnidad: "Solemnidad",
  fiesta: "Fiesta",
  memoria: "Memoria",
  "memoria-libre": "Memoria libre",
  domingo: "Domingo",
  feria: "Feria",
  conmemoracion: "Conmemoración",
};
