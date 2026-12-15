import type { Metadata, Viewport } from "next";
import { Nunito } from "next/font/google";
import "./globals.css";
import { BottomNav } from "@/components/BottomNav";
import { ServiceWorker } from "@/components/ServiceWorker";

const nunito = Nunito({ variable: "--font-nunito", subsets: ["latin", "latin-ext"], display: "swap" });

export const metadata: Metadata = {
  title: "Quiz Bombers · Pràctica per a les oposicions",
  description:
    "Practica la prova de coneixements de les oposicions de Bomber/a de la Generalitat de Catalunya amb preguntes oficials, simulacres i estadístiques.",
  manifest: "/manifest.webmanifest",
  appleWebApp: { capable: true, title: "Quiz Bombers", statusBarStyle: "default" },
  icons: { icon: "/icons/icon-192.png", apple: "/icons/icon-192.png" },
};

export const viewport: Viewport = {
  themeColor: "#e4dbf7",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ca" className={nunito.variable}>
      <body>
        <a
          href="#contingut"
          className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-xl focus:bg-paper focus:px-4 focus:py-2"
        >
          Salta al contingut
        </a>
        <BottomNav />
        <main id="contingut" className="mx-auto w-full max-w-3xl px-4 pb-8 pt-5 md:pl-28 md:pr-6 md:pt-8">
          {children}
        </main>
        <ServiceWorker />
      </body>
    </html>
  );
}
