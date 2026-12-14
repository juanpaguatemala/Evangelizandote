export function AnilloProgreso({ valor, total, claro = false, tam = 64 }: { valor: number; total: number; claro?: boolean; tam?: number }) {
  const pct = total ? Math.min(1, valor / total) : 0;
  const r = 26;
  const c = 2 * Math.PI * r;
  return (
    <div className="relative shrink-0" style={{ width: tam, height: tam }} role="img" aria-label={`${valor} de ${total} completados`}>
      <svg viewBox="0 0 64 64" className="h-full w-full -rotate-90">
        <circle cx="32" cy="32" r={r} fill="none" strokeWidth="5" className={claro ? "stroke-white/15" : "stroke-marian/10 dark:stroke-white/10"} />
        <circle
          cx="32" cy="32" r={r} fill="none" strokeWidth="5" strokeLinecap="round"
          className="stroke-gold transition-[stroke-dashoffset] duration-700"
          strokeDasharray={c} strokeDashoffset={c * (1 - pct)}
        />
      </svg>
      <span className={`absolute inset-0 grid place-items-center text-xs font-semibold tabular-nums ${claro ? "text-ivory" : "text-marian dark:text-ivory"}`}>
        {Math.round(pct * 100)}%
      </span>
    </div>
  );
}

export function BarraProgreso({ valor, total, etiqueta }: { valor: number; total: number; etiqueta: string }) {
  const pct = total ? Math.round((valor / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1.5 flex justify-between text-xs text-ink/60 dark:text-ivory/60">
        <span>{etiqueta}</span>
        <span className="tabular-nums">{valor}/{total} · {pct}%</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-marian/10 dark:bg-white/10" role="progressbar" aria-valuenow={valor} aria-valuemin={0} aria-valuemax={total} aria-label={etiqueta}>
        <div className="h-full rounded-full bg-gradient-to-r from-gold to-gold-light transition-[width] duration-700" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}
