import { SITE_NAME } from "@/lib/site";
import type { MetadataRoute } from "next";

// What phones and computers use when somebody saves the site as an app
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: SITE_NAME,
    short_name: SITE_NAME,
    start_url: "/",
    display: "standalone",
    background_color: "#ffffff", // Matches the white behind the logo in the maskable icon
    theme_color: "#241a40",
    icons: [
      { src: "/icon.png", sizes: "192x192", type: "image/png" },
      { src: "/images/rw-logo.png", sizes: "512x512", type: "image/png" },
      // Has room around the logo so Android can cut it to a circle
      { src: "/images/rw-logo-maskable.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
