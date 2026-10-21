"use client";

import Script from "next/script";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

// -----------------------------------------
// TikTok Pixel.
//
// No-op until NEXT_PUBLIC_TIKTOK_PIXEL_ID is set, so
// this is safe to leave merged with (or without) a
// configured pixel. We load the SDK via next/script and
// initialize it in onLoad, then re-send a page view on
// every client-side navigation — otherwise an SPA would
// only ever report one page view per cold load and
// "Landing Page Views" would badly under-count.
// -----------------------------------------

export default function TikTokPixel() {
  const pixelId = process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;

  const pathname = usePathname();
  const initialized = useRef(false);

  useEffect(() => {
    if (!pixelId || !initialized.current) return;

    try {
      window.ttq?.page();
    } catch (error) {
      console.warn("TikTok page view failed", error);
    }
  }, [pathname, pixelId]);

  if (!pixelId) return null;

  return (
    <Script
      id="tiktok-pixel-sdk"
      src={`https://analytics.tiktok.com/i18n/pixel/sdk.js?sdkid=${pixelId}&lib=ttq`}
      strategy="afterInteractive"
      onLoad={() => {
        try {
          window.ttq?.load(pixelId);
          window.ttq?.page();
          initialized.current = true;
        } catch (error) {
          console.warn("TikTok pixel init failed", error);
        }
      }}
    />
  );
}
