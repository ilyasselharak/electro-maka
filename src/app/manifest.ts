import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} ${SITE.nameAr}`,
    short_name: SITE.name,
    start_url: "/",
    display: "standalone",
    background_color: "#F5F8F6",
    theme_color: "#0E5A47",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
