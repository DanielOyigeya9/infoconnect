// -----------------------------------------
// Analytics event tracking.
//
// Centralizes third-party tracking so feature code
// never talks to a vendor SDK directly, and a
// blocked / not-yet-loaded script can never break a
// user flow (every call is guarded + silent on fail).
//
// Only the TikTok Pixel is wired for now. Add Meta /
// GA4 behind these same helpers later.
// -----------------------------------------

const TIKTOK_PIXEL_ID =
  process.env.NEXT_PUBLIC_TIKTOK_PIXEL_ID;

declare global {
  interface Window {
    ttq?: {
      load: (pixelId: string) => void;
      page: () => void;
      track: (
        event: string,
        properties?: Record<string, unknown>
      ) => void;
    };
  }
}

export function isTikTokEnabled(): boolean {
  return Boolean(TIKTOK_PIXEL_ID);
}

// Fire a raw TikTok event. Safe to call anywhere.
export function trackTikTok(
  event: string,
  properties?: Record<string, unknown>
) {
  if (!TIKTOK_PIXEL_ID) return;
  if (typeof window === "undefined") return;

  try {
    window.ttq?.track(event, properties);
  } catch (error) {
    // Analytics must never break the product.
    console.warn(`TikTok track failed (${event})`, error);
  }
}

// Standard TikTok conversion event. This is the event
// a paid campaign should optimize against.
export function trackCompleteRegistration() {
  trackTikTok("CompleteRegistration", {
    registration_method: "email",
    currency: "USD",
    value: 0,
  });
}
