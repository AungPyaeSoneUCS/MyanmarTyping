import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Ultimate Myanmar Typing Wizard",
    short_name: "Myanmar Typing",
    description:
      "Practice Myanmar typing with guided lessons, keyboard hints, and progress tracking.",
    start_url: "/",
    display: "standalone",
    background_color: "#0f2a1a",
    theme_color: "#1b5b2d",
    orientation: "any",
    categories: ["education", "productivity"],
    icons: [
      {
        src: "/icons/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icons/icon-512-maskable.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
