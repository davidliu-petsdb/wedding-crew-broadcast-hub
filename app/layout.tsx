import type { Metadata, Viewport } from "next";
import {
  Cormorant_Garamond,
  Inter,
  Noto_Sans_TC,
  Noto_Serif_TC,
} from "next/font/google";
import { Providers } from "@/components/providers";
import "./globals.css";

const heading = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading-latin",
});

const headingTc = Noto_Serif_TC({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-heading-tc",
});

const body = Inter({
  subsets: ["latin"],
  variable: "--font-body-latin",
});

const bodyTc = Noto_Sans_TC({
  subsets: ["latin"],
  weight: ["400", "500", "700"],
  variable: "--font-body-tc",
});

export const metadata: Metadata = {
  title: "婚禮兄弟姊妹發報中心",
  description: "私人婚禮專屬公告與通知空間",
  applicationName: "婚禮發報中心",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "婚禮發報",
  },
  formatDetection: {
    telephone: false,
  },
  icons: {
    icon: [
      { url: "/icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/icons/apple-touch-icon.png", sizes: "180x180" }],
  },
};

export const viewport: Viewport = {
  themeColor: "#FDFBFA",
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="zh-HK"
      className={`${heading.variable} ${headingTc.variable} ${body.variable} ${bodyTc.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
