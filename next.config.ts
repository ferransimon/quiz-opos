import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // PWA 100% estàtica i offline: sense backend.
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  // Només afecta `next dev`: permet obrir el servidor de desenvolupament des del mòbil/altres
  // equips de la xarxa local (si no, Next bloqueja HMR i la pàgina es queda a "Carregant…").
  allowedDevOrigins: ["192.168.*.*", "10.*.*.*", "*.local"],
};

export default nextConfig;
