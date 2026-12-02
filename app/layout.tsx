import type { Metadata } from "next";
import { Fraunces, Space_Mono } from "next/font/google";
import Script from "next/script";
import "./globals.css";
import "./atlas.css";
import { CommandPalette } from "@/components/search/CommandPalette";
import { getCities, getPeople, getStories } from "@/lib/content";
import { buildSearchIndex } from "@/lib/search";
import { pageOgImage } from "@/lib/social/paths";

// Display serif (Fraunces) + evidence mono (Space Mono) self-hosted.
// Body grotesque (Satoshi) loads via Fontshare below with a system fallback
// stack defined in atlas.css, so the page never depends on that request.
const fraunces = Fraunces({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-serif",
  display: "swap",
});

const spaceMono = Space_Mono({
  subsets: ["latin"],
  weight: ["400", "700"],
  variable: "--font-mono",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://the40.cc"),
  title: {
    default: "THE 40 — 40 Cities. 40 People. 40 Stories. 40 Lessons.",
    template: "%s | THE 40",
  },
  description:
    "An exploration of people, places, movement and the experiences that make us human. A 40MinFit Original.",
  verification: {
    google: "Ccq3ndDmTJaVHLnmteStFV9_hO-sykxWjqhRqohASHs",
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "https://the40.cc",
    siteName: "THE 40",
    title: "THE 40 — 40 Cities. 40 People. 40 Stories. 40 Lessons.",
    description: "An exploration of people, places, movement and the experiences that make us human.",
    images: [{ url: pageOgImage("home"), width: 1200, height: 630, alt: "THE 40 — People in Motion" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "THE 40 — 40 Cities. 40 People. 40 Stories. 40 Lessons.",
    description: "An exploration of people, places, movement and the experiences that make us human.",
    images: [{ url: pageOgImage("home"), width: 1200, height: 630, alt: "THE 40 — People in Motion" }],
  },
};

export default async function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const [stories, people, cities] = await Promise.all([getStories(), getPeople(), getCities()]);
  const index = buildSearchIndex(stories, people, cities);
  return (
    <html lang="en" className={`${fraunces.variable} ${spaceMono.variable}`}>
      <link rel="preconnect" href="https://api.fontshare.com" crossOrigin="anonymous" />
      <link
        href="https://api.fontshare.com/v2/css?f[]=satoshi@400,500,700&display=swap"
        rel="stylesheet"
      />
      <body>
        {/* Measurement: GTM (analytics) + Clarity (behavior). Public IDs by design. */}
        <Script
          id="gtm"
          strategy="afterInteractive"
          src="https://www.googletagmanager.com/gtm.js?id=GTM-P43KVTV2"
        />
        <Script id="gtm-init" strategy="afterInteractive">
          {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());`}
        </Script>
        <Script id="clarity" strategy="afterInteractive">
          {`(function(c,l,a,r,i,t,y){c[a]=c[a]||function(){(c[a].q=c[a].q||[]).push(arguments)};t=l.createElement(r);t.async=1;t.src="https://www.clarity.ms/tag/"+i;y=l.getElementsByTagName(r)[0];y.parentNode.insertBefore(t,y);})(window,document,"clarity","script","zmkte5qvth");`}
        </Script>
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-P43KVTV2"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
            title="Google Tag Manager"
          />
        </noscript>
        {children}
        <CommandPalette index={index} />
      </body>
    </html>
  );
}
