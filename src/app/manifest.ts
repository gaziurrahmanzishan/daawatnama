import type { MetadataRoute } from "next";

// Lets phones "Add to Home Screen" (needed for notifications on iPhone).
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "দাওয়াতনামা",
    short_name: "দাওয়াতনামা",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#fbf6ec",
    theme_color: "#7a1f35",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
