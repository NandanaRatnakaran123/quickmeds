"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";

/** Animated 3D hero. The flat illustration stays visible while loading and if WebGL is unavailable. */
export function Hero3D() {
  const container = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    let cleanup: (() => void) | undefined;
    // Loaded on demand so three.js does not delay the rest of the page.
    import("./hero-scene")
      .then(({ mountHeroScene }) => {
        if (cancelled || !container.current) return;
        const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        cleanup = mountHeroScene(container.current, reducedMotion);
        setReady(true);
      })
      .catch((error) => console.warn("3D banner unavailable", error));
    return () => {
      cancelled = true;
      cleanup?.();
    };
  }, []);

  return (
    <div
      ref={container}
      role="img"
      aria-label="3D illustration of a medicine bottle, capsules and tablets"
      className="relative mx-auto aspect-[4/3] w-full max-w-lg"
    >
      {!ready && <Image src="/images/hero.svg" alt="" fill className="object-contain" priority />}
    </div>
  );
}
