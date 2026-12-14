export function rutaReto(r: { id: string; slug?: string }) {
  return r.slug ? `/${r.slug}` : `/retos/${r.id}`;
}
