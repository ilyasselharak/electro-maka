import type { MetadataRoute } from "next";
import { SITE } from "@/lib/site";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: `${SITE.name} ${SITE.nameAr}`,
    short_name: SITE.name,
    start_url: "/",
    display: "standalone",
    background_color: "#F2F5FA",
    theme_color: "#1B3FAE",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml" }],
  };
}
