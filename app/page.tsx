import { Inicio } from "@/components/inicio";
import { getPortadas, getResumenes, getReto } from "@/lib/content";

export default function Page() {
  const resumenes = getResumenes();
  const reto = getReto("proverbios");
  return <Inicio portadas={getPortadas()} resumenes={resumenes} retoProverbios={{ id: reto?.id ?? "", total: reto?.items.length ?? 31 }} />;
}
