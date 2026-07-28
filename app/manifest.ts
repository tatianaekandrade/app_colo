import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Colo — Diário de amamentação",
    short_name: "Colo",
    description: "Cronometre cada peito e acompanhe as mamadas do seu bebê.",
    start_url: "/",
    display: "standalone",
    background_color: "#fbf8f3",
    theme_color: "#fbf8f3",
    icons: [{ src: "/icon", sizes: "512x512", type: "image/png" }],
  };
}
