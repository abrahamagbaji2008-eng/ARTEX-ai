import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "ARTEX — Autonomous Penetration Testing Console",
    short_name: "ARTEX",
    description: "Mobile-friendly access to the ARTEX autonomous security platform.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    display_override: ["standalone", "minimal-ui"],
    orientation: "any",
    background_color: "#090d16",
    theme_color: "#090d16",
    categories: ["productivity", "developer", "security"],
    icons: [
      {
        src: "/artex-icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any"
      }
    ]
  };
}
