"use client";

import { useEffect, useRef, useState } from "react";
import Script from "next/script";
import { usePathname, useSearchParams } from "next/navigation";

interface MetaPixelProps {
  initialPixelId?: string;
}

export default function MetaPixel({ initialPixelId = "" }: MetaPixelProps) {
  const [pixelId, setPixelId] = useState<string>(initialPixelId.trim());
  const [scriptLoaded, setScriptLoaded] = useState(false);
  const initializedIdRef = useRef<string>("");
  const lastTrackedPathRef = useRef<string>("");
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // Fetch runtime META_PIXEL_ID from server so changing .env + restarting server
  // connects the new pixel even on statically cached pages.
  useEffect(() => {
    let active = true;
    fetch("/api/pixel", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data?.pixelId && data.pixelId !== pixelId) {
          setPixelId(String(data.pixelId).trim());
        }
      })
      .catch(() => {
        // Keep initialPixelId if runtime endpoint is unavailable
      });
    return () => {
      active = false;
    };
  }, [pixelId]);

  useEffect(() => {
    if (!pixelId || !scriptLoaded || typeof window === "undefined") return;
    if (typeof window.fbq !== "function") return;

    if (initializedIdRef.current !== pixelId) {
      window.fbq("init", pixelId);
      initializedIdRef.current = pixelId;
      window.fbq("track", "PageView");
      lastTrackedPathRef.current = `${pathname}?${searchParams?.toString() || ""}`;
    }
  }, [pixelId, scriptLoaded, pathname, searchParams]);

  // Track PageView on client-side route transitions
  useEffect(() => {
    if (!pixelId || !scriptLoaded || typeof window === "undefined") return;
    if (typeof window.fbq !== "function") return;
    if (initializedIdRef.current !== pixelId) return;

    const currentRoute = `${pathname}?${searchParams?.toString() || ""}`;
    if (lastTrackedPathRef.current && lastTrackedPathRef.current !== currentRoute) {
      window.fbq("track", "PageView");
    }
    lastTrackedPathRef.current = currentRoute;
  }, [pathname, searchParams, pixelId, scriptLoaded]);

  if (!pixelId) return null;

  return (
    <>
      <Script
        id="meta-pixel-base"
        strategy="afterInteractive"
        onReady={() => setScriptLoaded(true)}
        dangerouslySetInnerHTML={{
          __html: `
            !function(f,b,e,v,n,t,s)
            {if(f.fbq)return;n=f.fbq=function(){n.callMethod?
            n.callMethod.apply(n,arguments):n.queue.push(arguments)};
            if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
            n.queue=[];t=b.createElement(e);t.async=!0;
            t.src=v;s=b.getElementsByTagName(e)[0];
            s.parentNode.insertBefore(t,s)}(window, document,'script',
            'https://connect.facebook.net/en_US/fbevents.js');
            fbq('init', '${pixelId}');
            fbq('track', 'PageView');
          `,
        }}
      />
      <noscript>
        <img
          height="1"
          width="1"
          style={{ display: "none" }}
          src={`https://www.facebook.com/tr?id=${pixelId}&ev=PageView&noscript=1`}
          alt=""
        />
      </noscript>
    </>
  );
}
