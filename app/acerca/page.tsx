import type { Metadata } from "next";
import Link from "next/link";
import { getCalendario, getLibro, getMeses, getRetos } from "@/lib/content";
import { fechaLarga } from "@/lib/fechas";

export const metadata: Metadata = {
  title: "Sobre esta edición",
  description: "Créditos, fuentes, traducción bíblica y estado editorial de EvangelizAndo 2027.",
};

export default function Page() {
  const meses = getMeses();
  const libro = getLibro(getRetos()[0]?.textoFuente ?? null);
  const notasCal = getCalendario().filter((d) => d.revisar);
  return (
    <div className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <p className="etiqueta">Créditos y transparencia</p>
      <h1 className="mt-1 font-display text-5xl font-bold text-marian dark:text-ivory">Sobre esta edición</h1>

      <section className="mt-8 space-y-4">
        <p className="prosa-sagrada">EvangelizAndo 2027 es el complemento interactivo de la revista mensual del mismo nombre: 365 días caminando con Cristo durante el Año Santo Jubilar Jacobeo 2027. Edición de Guatemala.</p>
        <p className="prosa-sagrada">Esta publicación no sustituye la celebración eucarística.</p>
      </section>

      <section className="tarjeta mt-8 p-6">
        <h2 className="font-display text-2xl font-semibold text-marian dark:text-ivory">Textos bíblicos</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm leading-relaxed text-ink/75 dark:text-ivory/75">
          <li>Lecturas del día: archivo facilitado para la revista, traducción atribuida a Félix Torres Amat. Se conserva la ortografía histórica y la numeración de los salmos de la Vulgata.</li>
          <li><b>No es el leccionario oficial de Guatemala.</b> Para la Misa, sigue siempre el leccionario aprobado.</li>
          {libro && <li>Texto completo de {libro.libro} en el Proverbios Challenge: {libro.traduccion}, {libro.edicion}. Licencia {libro.licencia} (dominio público), tomado de <a className="underline" href="https://emendatio.reverdin.eu/" target="_blank" rel="noopener noreferrer">emendatio.reverdin.eu</a>.</li>}
          <li>Las citas siguen la nomenclatura católica (por ejemplo, Jn 3,16 y Mt 2,1-12).</li>
        </ul>
      </section>

      <section className="tarjeta mt-6 p-6">
        <h2 className="font-display text-2xl font-semibold text-marian dark:text-ivory">Estado editorial</h2>
        {meses.map((m) => (
          <div key={m.mes} className="mt-3">
            <p className="font-medium text-marian dark:text-ivory">{m.tomo} · {m.nombre}</p>
            <p className="mt-1 text-sm text-ink/70 dark:text-ivory/70">{m.estadoEditorial.nota}</p>
            <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/70 dark:text-ivory/70">
              {m.estadoEditorial.pendientes.map((p) => <li key={p}>{p}</li>)}
            </ul>
          </div>
        ))}
        <p className="mt-4 text-sm text-ink/70 dark:text-ivory/70">La sección «Peregrinos de la fe» contiene textos informativos provisionales, pendientes de revisión editorial.</p>
      </section>

      <section className="tarjeta mt-6 p-6">
        <h2 className="font-display text-2xl font-semibold text-marian dark:text-ivory">Puntos en revisión</h2>
        <ul className="mt-3 space-y-2 text-sm text-ink/75 dark:text-ivory/75">
          {meses.flatMap((m) => m.dias.filter((d) => d.revision.length).map((d) => (
            <li key={d.fecha}><Link href={`/dia/${d.fecha}`} className="font-medium text-marian underline-offset-2 hover:underline dark:text-gold-light">{fechaLarga(d.fecha, false)}</Link>: {d.revision.join(" ")}</li>
          )))}
          {notasCal.filter((d) => !meses.some((m) => m.dias.some((x) => x.fecha === d.fecha))).map((d) => (
            <li key={d.fecha}><span className="font-medium">{fechaLarga(d.fecha, false)}</span>: {d.nota}</li>
          ))}
        </ul>
      </section>

      <section className="mt-6 text-sm leading-relaxed text-ink/65 dark:text-ivory/65">
        <h2 className="font-display text-2xl font-semibold text-marian dark:text-ivory">Privacidad</h2>
        <p className="mt-2">La aplicación no pide registro ni guarda datos en servidores. El diario espiritual, los favoritos y el progreso se quedan en tu dispositivo. Puedes exportarlos, importarlos o borrarlos desde <Link className="underline" href="/mi-camino">Mi camino</Link>.</p>
      </section>
    </div>
  );
}
