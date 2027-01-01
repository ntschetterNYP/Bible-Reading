import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Bible Reading Plan",
    short_name: "Bible Reading",
    start_url: "/",
    display: "standalone",
    background_color: "#f6f1e7",
    theme_color: "#7a1f2b",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
