import { useEffect } from "react";

declare global {
  interface Window {
    fbq?: (...args: unknown[]) => void;
    _fbq?: unknown;
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function trackInitiateCheckout() {
  if (typeof window === "undefined") return;
  try {
    if (typeof window.fbq === "function") {
      window.fbq("track", "InitiateCheckout", {
        value: 47.0,
        currency: "BRL",
        content_name: "Diagnóstico Comportamental ID360",
      });
    }
    if (Array.isArray(window.dataLayer)) {
      window.dataLayer.push({
        event: "begin_checkout",
        value: 47.0,
        currency: "BRL",
        item_name: "Diagnóstico Comportamental ID360",
      });
    }
  } catch {
    // ignore tracking errors
  }
}

export default function AnalyticsTracker({
  metaPixelId,
  gtmId,
  pageType,
}: {
  metaPixelId?: string;
  gtmId?: string;
  pageType: "landing" | "thankyou";
}) {
  useEffect(() => {
    if (typeof window === "undefined") return;

    const cleanPixel = (metaPixelId || "").trim();
    const cleanGtm = (gtmId || "").trim();

    if (cleanGtm && !document.getElementById("id360-gtm-script")) {
      window.dataLayer = window.dataLayer || [];
      window.dataLayer.push({ "gtm.start": Date.now(), event: "gtm.js" });
      const script = document.createElement("script");
      script.id = "id360-gtm-script";
      script.async = true;
      script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(cleanGtm)}`;
      document.head.appendChild(script);
    }

    if (cleanPixel && !document.getElementById("id360-meta-pixel")) {
      const script = document.createElement("script");
      script.id = "id360-meta-pixel";
      script.text = `!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${cleanPixel.replace(/[^0-9a-zA-Z_-]/g, "")}');`;
      document.head.appendChild(script);
    }

    if (typeof window.fbq === "function") {
      window.fbq("track", "PageView");
      if (pageType === "landing") {
        window.fbq("track", "ViewContent", {
          content_name: "Diagnóstico Comportamental ID360",
          value: 47.0,
          currency: "BRL",
        });
      } else if (pageType === "thankyou") {
        const params = new URLSearchParams(window.location.search);
        const txId =
          params.get("transaction") ||
          params.get("order") ||
          params.get("tid") ||
          undefined;
        window.fbq(
          "track",
          "Purchase",
          {
            value: 47.0,
            currency: "BRL",
            content_name: "Diagnóstico Comportamental ID360",
          },
          txId ? { eventID: txId } : undefined
        );
      }
    }

    if (pageType === "thankyou" && Array.isArray(window.dataLayer)) {
      const params = new URLSearchParams(window.location.search);
      window.dataLayer.push({
        event: "purchase",
        transaction_id:
          params.get("transaction") || params.get("order") || undefined,
        value: 47.0,
        currency: "BRL",
      });
    }
  }, [metaPixelId, gtmId, pageType]);

  return null;
}
