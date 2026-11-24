import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Komputy",
    short_name: "Komputy",
    description: "Automate complex calculations, simplify reporting and manage key financial processes in one secure platform.",
    start_url: "/hub",
    display: "standalone",
    background_color: "#f4faf9",
    theme_color: "#f4faf9",
    icons: [
      { src: "/brand/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/brand/icon-512.png", sizes: "512x512", type: "image/png" },
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
    ],
  };
}
