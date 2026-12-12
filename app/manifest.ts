import type { MetadataRoute } from "next";
import { SITE_DESCRIPTION, SITE_NAME } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE_NAME} — Flutter Developer`,
    short_name: "Mohamed",
    description: SITE_DESCRIPTION,
    start_url: "/",
    display: "standalone",
    background_color: "#061528",
    theme_color: "#061528",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "180x180", type: "image/png" },
    ],
  };
}
