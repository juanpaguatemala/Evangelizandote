"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  BookOpen, CalendarDays, Heart, Home, Library, Menu, NotebookPen, Route, Sparkles, UserRound, X, Trophy, Info,
} from "lucide-react";
import { Logo } from "./marca";
import { SelectorTema } from "./ajustes";

const PRINCIPAL = [
  { href: "/", label: "Hoy", icon: Home },
  { href: "/calendario", label: "Calendario", icon: CalendarDays },
  { href: "/proverbios", label: "Proverbios", icon: BookOpen },
  { href: "/diario", label: "Diario", icon: NotebookPen },
];

const TODAS = [
  ...PRINCIPAL,
  { href: "/jacobeo", label: "Peregrinos de la fe", icon: Route },
  { href: "/retos", label: "Retos bíblicos", icon: Trophy },
  { href: "/favoritos", label: "Favoritos", icon: Heart },
  { href: "/mi-camino", label: "Mi camino", icon: UserRound },
  { href: "/revista", label: "Revista", icon: Library },
  { href: "/acerca", label: "Sobre esta edición", icon: Info },
];

function activo(path: string, href: string) {
  if (href === "/") return path === "/" || path.startsWith("/dia/");
  return path === href || path.startsWith(href + "/");
}

export function Encabezado() {
  const path = usePathname();
  const [abierto, setAbierto] = useState(false);

  // Bloquear el desplazamiento de fondo y cerrar con Escape mientras el menú está abierto
  useEffect(() => {
    if (!abierto) return;
    const previo = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const tecla = (e: KeyboardEvent) => { if (e.key === "Escape") setAbierto(false); };
    window.addEventListener("keydown", tecla);
    return () => { document.body.style.overflow = previo; window.removeEventListener("keydown", tecla); };
  }, [abierto]);

  return (
    <>
    <header data-accesorio className="sticky top-0 z-40 border-b border-marian/10 bg-ivory/85 backdrop-blur-md dark:border-white/10 dark:bg-night/85">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <Logo />
        <nav aria-label="Principal" className="hidden items-center gap-1 lg:flex">
          {[...TODAS.slice(0, 5), TODAS[7], TODAS[8]].map((i) => (
            <Link
              key={i.href}
              href={i.href}
              aria-current={activo(path, i.href) ? "page" : undefined}
              className={`rounded-full px-3 py-1.5 text-sm transition-colors ${activo(path, i.href) ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "text-marian/80 hover:bg-marian/5 dark:text-ivory/75 dark:hover:bg-white/5"}`}
            >
              {i.label === "Peregrinos de la fe" ? "Jacobeo" : i.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-1">
          <SelectorTema />
          <button
            type="button"
            onClick={() => setAbierto(true)}
            className="grid h-10 w-10 place-items-center rounded-full text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5"
            aria-label="Abrir menú"
            aria-expanded={abierto}
          >
            <Menu className="h-5 w-5" />
          </button>
        </div>
      </div>
    </header>
    {abierto && createPortal(
        <div className="fixed inset-0 z-50" role="dialog" aria-modal="true" aria-label="Menú">
          <button className="absolute inset-0 bg-night/50 backdrop-blur-sm" aria-label="Cerrar menú" onClick={() => setAbierto(false)} />
          <div className="absolute right-0 top-0 flex h-full w-[min(22rem,88vw)] flex-col overflow-y-auto bg-ivory p-6 pt-[max(1.5rem,env(safe-area-inset-top))] shadow-2xl animate-aparecer dark:bg-night-2">
            <div className="mb-6 flex items-center justify-between">
              <span className="etiqueta">365 días caminando con Cristo</span>
              <button onClick={() => setAbierto(false)} className="grid h-10 w-10 place-items-center rounded-full hover:bg-marian/5 dark:hover:bg-white/5" aria-label="Cerrar menú">
                <X className="h-5 w-5" />
              </button>
            </div>
            <nav aria-label="Secciones" className="flex flex-col gap-1">
              {TODAS.map((i) => (
                <Link
                  key={i.href}
                  href={i.href}
                  onClick={() => setAbierto(false)}
                  aria-current={activo(path, i.href) ? "page" : undefined}
                  className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[0.95rem] ${activo(path, i.href) ? "bg-marian text-ivory dark:bg-gold dark:text-night" : "text-marian hover:bg-marian/5 dark:text-ivory dark:hover:bg-white/5"}`}
                >
                  <i.icon className="h-5 w-5 opacity-80" />
                  {i.label}
                </Link>
              ))}
            </nav>
            <div className="mt-auto pt-6 text-xs leading-relaxed text-ink/60 dark:text-ivory/50">
              <Sparkles className="mb-2 h-4 w-4 text-gold" />
              Año Santo Jubilar Jacobeo 2027 · Guatemala
            </div>
          </div>
        </div>,
        document.body,
      )}
    </>
  );
}

export function BarraInferior() {
  const path = usePathname();
  const items = [...PRINCIPAL, { href: "/mi-camino", label: "Mi camino", icon: UserRound }];
  return (
    <nav
      data-accesorio
      aria-label="Accesos rápidos"
      className="fixed inset-x-0 bottom-0 z-40 border-t border-marian/10 bg-ivory/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md dark:border-white/10 dark:bg-night/95 lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {items.map((i) => {
          const a = activo(path, i.href);
          return (
            <li key={i.href}>
              <Link
                href={i.href}
                aria-current={a ? "page" : undefined}
                className={`flex flex-col items-center gap-1 py-2.5 text-[0.68rem] font-medium ${a ? "text-marian dark:text-gold-light" : "text-ink/55 dark:text-ivory/55"}`}
              >
                <i.icon className={`h-5 w-5 ${a ? "text-gold" : ""}`} strokeWidth={a ? 2.2 : 1.8} />
                {i.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

export function Pie() {
  return (
    <footer data-accesorio className="mt-16 border-t border-marian/10 bg-marian text-ivory/80 dark:border-white/10 dark:bg-night-2">
      <div className="mx-auto grid max-w-6xl gap-8 px-6 py-12 pb-28 sm:grid-cols-3 lg:pb-12">
        <div>
          <p className="font-display text-2xl font-bold text-ivory">EvangelizAndo <span className="text-gold-light">2027</span></p>
          <p className="mt-1 text-sm">365 días caminando con Cristo</p>
          <p className="mt-4 text-xs leading-relaxed text-ivory/60">Edición especial del Año Santo Jubilar Jacobeo 2027. Guatemala.</p>
        </div>
        <div className="text-sm">
          <p className="etiqueta mb-3 text-gold-light">Explorar</p>
          <ul className="space-y-2">
            <li><Link className="hover:text-gold-light" href="/calendario">Calendario litúrgico</Link></li>
            <li><Link className="hover:text-gold-light" href="/proverbios">Proverbios Challenge</Link></li>
            <li><Link className="hover:text-gold-light" href="/jacobeo">Peregrinos de la fe</Link></li>
            <li><Link className="hover:text-gold-light" href="/revista">Biblioteca de la revista</Link></li>
          </ul>
        </div>
        <div className="text-xs leading-relaxed text-ivory/60">
          <p>Esta aplicación no sustituye la celebración eucarística.</p>
          <p className="mt-2">Textos bíblicos: traducción de Félix Torres Amat, con su ortografía histórica. No es el leccionario oficial de Guatemala.</p>
          <p className="mt-2">Tu diario y tu progreso se guardan solo en este dispositivo.</p>
          <p className="mt-3"><Link className="underline underline-offset-2 hover:text-gold-light" href="/acerca">Créditos y estado editorial</Link></p>
        </div>
      </div>
    </footer>
  );
}
