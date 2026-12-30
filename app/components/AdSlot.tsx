"use client";

import { useEffect, useRef, useState } from "react";
import type { AdPlacement } from "../lib/firebase/ads";
import { useSiteSettings } from "./SiteSettingsProvider";

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

export default function AdSlot({ name, height = 250 }: { name: string; height?: number }) {
  const { adsEnabled } = useSiteSettings();
  const [placement, setPlacement] = useState<AdPlacement | null>(null);
  const [loading, setLoading] = useState(true);
  const [adError, setAdError] = useState(false);
  const pushedKey = useRef<string | null>(null);

  useEffect(() => {
    let active = true;
    let unsubscribe: (() => void) | undefined;

    if (!adsEnabled) {
      setPlacement(null);
      setLoading(false);
      setAdError(false);
      pushedKey.current = null;
      return;
    }

    setLoading(true);
    void import("../lib/firebase/ads")
      .then(({ subscribeToAdPlacement }) => {
        if (!active) return;
        unsubscribe = subscribeToAdPlacement(
          name,
          (item) => {
            if (!active) return;
            setPlacement(item);
            setLoading(false);
            setAdError(false);
          },
          (error) => {
            if (!active) return;
            console.error("Ad placement failed to load:", name, error);
            setPlacement(null);
            setLoading(false);
            setAdError(true);
          },
        );
      })
      .catch((error) => {
        console.error("Failed to initialize ad placement:", name, error);
        if (active) {
          setPlacement(null);
          setLoading(false);
          setAdError(true);
        }
      });

    return () => {
      active = false;
      unsubscribe?.();
    };
  }, [name, adsEnabled]);

  useEffect(() => {
    if (!placement?.enabled || !placement.clientId || !placement.slotId) {
      pushedKey.current = null;
      return;
    }

    const placementKey = placement.clientId + ":" + placement.slotId + ":" + placement.format;
    if (pushedKey.current === placementKey) return;

    const scriptSelector = 'script[data-adsense-client="' + placement.clientId + '"]';
    let script = document.querySelector<HTMLScriptElement>(scriptSelector);

    if (!script) {
      script = document.createElement("script");
      script.async = true;
      script.crossOrigin = "anonymous";
      script.dataset.adsenseClient = placement.clientId;
      script.src = "https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=" + encodeURIComponent(placement.clientId);
      script.onerror = () => setAdError(true);
      document.head.appendChild(script);
    }

    try {
      window.adsbygoogle = window.adsbygoogle || [];
      window.adsbygoogle.push({});
      pushedKey.current = placementKey;
    } catch (error) {
      console.error("AdSense could not initialize this placement:", error);
      setAdError(true);
    }
  }, [placement]);

  const configured = adsEnabled && placement?.enabled && placement.clientId && placement.slotId;

  return (
    <aside className="ad-slot" data-ad-placement={name} style={{ minHeight: height }} aria-label="Advertisement">
      {configured && !adError ? (
        <ins
          className="adsbygoogle"
          style={{ display: "block", minHeight: height }}
          data-ad-client={placement.clientId}
          data-ad-slot={placement.slotId}
          data-ad-format={placement.format}
          data-full-width-responsive="true"
        />
      ) : (
        <>
          <span>Advertisement</span>
          <small>
            {!adsEnabled
              ? "Advertisements are disabled"
              : loading
                ? "Loading placement..."
                : adError
                  ? "Advertisement is temporarily unavailable"
                  : placement
                    ? "Placement disabled by administrator"
                    : "Ad placement not configured"}
          </small>
        </>
      )}
    </aside>
  );
}
