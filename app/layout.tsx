import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Toaster } from "react-hot-toast";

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
    default: "InfoConnect",
    template: "%s | InfoConnect",
  },

  description:
    "Connect with businesses, complete surveys, and earn rewards worldwide.",

  applicationName: "InfoConnect",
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
      <body>

  {children}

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
