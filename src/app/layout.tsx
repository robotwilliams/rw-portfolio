import ConditionalLayout from "@/components/ConditionalLayout";
import { bootScript } from "@/lib/boot";
import { getDesktopContent } from "@/lib/markdown";
import { sceneScript } from "@/lib/scenes";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { Analytics } from "@vercel/analytics/next";
import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans, Jersey_10, VT323 } from "next/font/google";
import "./globals.css";
import "./boot.css";

const uiFont = Jersey_10({ variable: "--font-ui", subsets: ["latin"], weight: "400" });

const bodyFont = IBM_Plex_Sans({
  variable: "--font-body",
  subsets: ["latin"],
  weight: ["400", "600", "700"],
});

const terminalFont = VT323({
  variable: "--font-terminal",
  subsets: ["latin"],
  weight: "400",
});

// Site metadata for SEO and social sharing
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Rob Williams | Frontend Developer and Designer in Seattle",
    template: "%s | Robot Williams",
  },
  description:
    "I'm Rob Williams, also known as Robot Williams. I design and build websites in Seattle and remotely. My portfolio works like an old desktop computer.",
  alternates: { canonical: "./" },
  openGraph: { type: "website", siteName: SITE_NAME, url: "./" },
  twitter: { card: "summary_large_image" },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  userScalable: true,
  themeColor: "#241a40",
  colorScheme: "only light", // Keeps Samsung and Chrome from recoloring the pixel art
  viewportFit: "cover", // Required for safe-area-inset to work on iOS
};

// Root layout - wraps everything with fonts, styles, and desktop interface
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${uiFont.variable} ${bodyFont.variable} ${terminalFont.variable}`}
      suppressHydrationWarning // The scripts below add data-scene and data-booted
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: sceneScript }} />
        <script dangerouslySetInnerHTML={{ __html: bootScript }} />
      </head>
      <body className="antialiased">
        {/* Desktop interface for main site, admin and 404 render their own page */}
        <ConditionalLayout content={await getDesktopContent()}>
          {children}
        </ConditionalLayout>
        <Analytics />
      </body>
    </html>
  );
}
