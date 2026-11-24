import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Komputy",
    short_name: "Komputy",
    description: "Automate complex calculations, simplify reporting and manage key financial processes in one secure platform.",
    start_url: "/hub",
    display: "standalone",
    background_color: "#0b2d4d",
    theme_color: "#0b2d4d",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
