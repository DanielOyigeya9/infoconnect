import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";
import Script from "next/script"; // 1. Imported the Next.js Script component
import TikTokPixel from "@/components/analytics/TikTokPixel";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "OPINIX",
    template: "%s | OPINIX",
  },
  verification: {
    other: {
      "mitgo-verification": ["63d85ebe-fe30-41de-a753-5f44a01ab69e"],
    },
  },
  
  description:
    "Connect with businesses, complete surveys, and earn rewards worldwide.",
     
  keywords: [
    "Opinix",
    "paid surveys",
    "earn rewards",
    "online surveys",
    "survey rewards",
    "make money online",
    "crypto rewards",
  ],

  robots: {
    index: true,
    follow: true,
  },

  openGraph: {
    title: "Opinix – Share Opinions, Earn Rewards",
    description:
      "Share your opinions through surveys and earn rewards with Opinix.",
    type: "website",
  },

  twitter: {
    card: "summary_large_image",
    title: "Opinix – Share Opinions, Earn Rewards",
    description:
      "Share your opinions through surveys and earn rewards with Opinix.",
  },

  applicationName: "OPINIX",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        {/* 2. Added your Google AdSense snippet here with crossOrigin fixed */}
        <Script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-2449300581947189"
          crossOrigin="anonymous"
          strategy="afterInteractive"
        />
      </head>
      <body>
        {children}

        {/* TikTok Pixel (no-op until NEXT_PUBLIC_TIKTOK_PIXEL_ID is set) */}
        <TikTokPixel />

        <Toaster
          position="top-right"
          toastOptions={{
            duration: 3000,
            style: {
              borderRadius: "14px",
              background: "#ffffff",
              color: "#0f172a",
              border: "1px solid #e2e8f0",
            },
            success: {
              iconTheme: {
                primary: "#2563eb",
                secondary: "#ffffff",
              },
            },
            error: {
              iconTheme: {
                primary: "#dc2626",
                secondary: "#ffffff",
              },
            },
          }}
        />
      </body>
    </html>
  );
}
