import type { Metadata, Viewport } from "next";
import "@fontsource/cormorant-garamond/500.css";
import "@fontsource/cormorant-garamond/600.css";
import "@fontsource/cormorant-garamond/700.css";
import "@fontsource/cormorant-garamond/500-italic.css";
import "@fontsource/eb-garamond/400.css";
import "@fontsource/eb-garamond/500.css";
import "@fontsource/eb-garamond/400-italic.css";
import "@fontsource-variable/inter";
import "./globals.css";
import { BarraInferior, Encabezado, Pie } from "@/components/navegacion";
import { AplicarAjustes, SCRIPT_TEMA } from "@/components/ajustes";
import { RegistrarSW } from "@/components/pwa";

const SITE = process.env.NEXT_PUBLIC_SITE_URL ?? "https://evangelizando2027.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE),
  title: {
    default: "EvangelizAndo 2027 · 365 días caminando con Cristo",
    template: "%s · EvangelizAndo 2027",
  },
  description:
    "Liturgia diaria, meditación del Evangelio, formación católica, Proverbios Challenge y diario espiritual. Edición especial del Año Santo Jubilar Jacobeo 2027. Guatemala.",
  applicationName: "EvangelizAndo 2027",
  keywords: ["evangelio del día", "lecturas católicas", "Año Jacobeo 2027", "Proverbios", "meditación", "Guatemala", "católico"],
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "EvangelizAndo", statusBarStyle: "black-translucent" },
  icons: {
    icon: [{ url: "/icons/favicon-48.png", sizes: "48x48" }, { url: "/icons/icon-192.png", sizes: "192x192" }],
    apple: "/icons/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    locale: "es_GT",
    siteName: "EvangelizAndo 2027",
    title: "EvangelizAndo 2027 · 365 días caminando con Cristo",
    description: "Un encuentro diario con la Palabra, la oración y la sabiduría. Año Santo Jubilar Jacobeo 2027.",
    images: [{ url: "/images/og-evangelizando.jpg", width: 1200, height: 630, alt: "EvangelizAndo 2027" }],
  },
  twitter: { card: "summary_large_image", images: ["/images/og-evangelizando.jpg"] },
  formatDetection: { telephone: false },
};

export const viewport: Viewport = {
  themeColor: "#0b2850",
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="es-GT" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_TEMA }} />
      </head>
      <body>
        <a href="#contenido" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-full focus:bg-marian focus:px-4 focus:py-2 focus:text-ivory">
          Saltar al contenido
        </a>
        <AplicarAjustes />
        <RegistrarSW />
        <Encabezado />
        <main id="contenido" className="pb-24 lg:pb-0">{children}</main>
        <Pie />
        <BarraInferior />
      </body>
    </html>
  );
}
