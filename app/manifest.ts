import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "婚禮兄弟姊妹發報中心",
    short_name: "婚禮發報",
    description: "私人婚禮專屬公告與通知空間",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#FDFBFA",
    theme_color: "#F7E7E9",
    lang: "zh-HK",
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
        src: "/icons/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
