import type { Metadata, Viewport } from "next";
import "./globals.css";
import Navigation from "@/components/Navigation";
import Footer from "@/components/Footer";
import { ChromeFrame } from "@/components/ChromeFrame";
import { AppSessionProvider } from "@/components/providers/AppSessionProvider";
import { Bebas_Neue, Inter, Inter_Tight, Outfit, Permanent_Marker } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";

export const permanentMarker = Permanent_Marker({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-permanent-marker",
});

const bebas = Bebas_Neue({
  weight: "400",
  subsets: ["latin"],
  display: "swap",
  variable: "--font-bebas",
});

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const interTight = Inter_Tight({
  weight: ["600", "700", "800"],
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter-tight",
});

/** Bebas and Outfit stay loaded for the /play app's own stylesheet. */
const outfit = Outfit({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-outfit",
});

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
      "https://leaguesports.co.za",
  ),
  title: {
    default: "LeagueSports | Watch, play & track sport in South Africa",
    template: "%s | LeagueSports",
  },
  description:
    "Find where to watch fixtures, book courts to play, and lock live scorecards across South Africa.",
  openGraph: {
    siteName: "LeagueSports",
    locale: "en_ZA",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#0c0f0c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const GA_MEASUREMENT_ID = process.env.NEXT_PUBLIC_GA_MEASUREMENT_ID;

  return (
    <html
      lang="en"
      className={`${permanentMarker.variable} ${bebas.variable} ${outfit.variable} ${inter.variable} ${interTight.variable}`}
    >
      <body className="flex min-h-screen min-w-0 flex-col overflow-x-clip bg-[var(--background)] text-[var(--foreground)] antialiased">
        <AppSessionProvider>
          <ChromeFrame nav={<Navigation />} footer={<Footer />}>
            {children}
          </ChromeFrame>
        </AppSessionProvider>
      </body>
      {GA_MEASUREMENT_ID && <GoogleAnalytics gaId={GA_MEASUREMENT_ID} />}
    </html>
  );
}
