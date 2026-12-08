import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://aknails.onrender.com"),
  title: "AK NAILS | Boutique Nail Studio & Cotizador con IA",
  description:
    "Cotiza tu diseño de uñas en segundos con Inteligencia Artificial Multimodal y agenda tu cita en tiempo real en AK NAILS.",
  manifest: "/manifest.json",
  icons: {
    icon: "/ak-nails-logo.png",
    apple: "/ak-nails-logo.png",
  },
  openGraph: {
    title: "AK NAILS | Boutique Nail Studio & Cotizador con IA",
    description:
      "Cotiza tu diseño de uñas en segundos con Inteligencia Artificial Multimodal y agenda tu cita en tiempo real en AK NAILS.",
    images: ["/ak-nails-logo-full.jpg"],
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "AK NAILS",
  },
};

export const viewport: Viewport = {
  themeColor: "#FCF9F7",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Great+Vibes&family=Montserrat:wght@500;600;700&family=Playfair+Display:wght@500;600;700&family=Poppins:wght@300;400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="font-poppins bg-marble text-espresso min-h-screen relative antialiased selection:bg-rosegold-light selection:text-espresso">
        {/* Overlay fijo de vetas de mármol en Rosa Palo (#F3E3DF) al 20% de opacidad */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 opacity-25 bg-repeat bg-center"
          style={{
            backgroundImage: "url('/marble-veins.svg')",
            backgroundSize: "900px 900px",
          }}
        />
        <div className="relative z-10">{children}</div>
      </body>
    </html>
  );
}
