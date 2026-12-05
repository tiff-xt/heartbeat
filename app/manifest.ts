import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Heartbeat",
    short_name: "Heartbeat",
    description: "Personal workout checklist and history",
    start_url: "/app",
    display: "standalone",
    background_color: "#fcf6fc",
    theme_color: "#fcf6fc",
    icons: [
      { src: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
