"use client";

import { useEffect, useRef, useState } from "react";

const MAX_PAGES = 20;

/** Draws a PDF as plain pages, without the browser viewer's toolbar or thumbnail panel. */
export function PdfPages({ src }: { src: string }) {
  const container = useRef<HTMLDivElement>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "failed">("loading");
  const [hidden, setHidden] = useState(0);

  useEffect(() => {
    const target = container.current;
    if (!target) return;
    let cancelled = false;
    let destroy: (() => Promise<void>) | undefined;

    async function draw(parent: HTMLDivElement) {
      // Loaded on demand: pdf.js is large and only needed here. The legacy build supports older browsers.
      const pdfjs = await import("pdfjs-dist/legacy/build/pdf.mjs");
      pdfjs.GlobalWorkerOptions.workerSrc = new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).toString();
      if (cancelled) return;
      const task = pdfjs.getDocument({ url: src });
      destroy = () => task.destroy();
      const pdf = await task.promise;
      const total = Math.min(pdf.numPages, MAX_PAGES);
      // Drawn larger than displayed so small print stays sharp.
      const width = Math.max(parent.clientWidth * Math.min(window.devicePixelRatio, 2), 1200);
      for (let number = 1; number <= total && !cancelled; number++) {
        const page = await pdf.getPage(number);
        const viewport = page.getViewport({ scale: width / page.getViewport({ scale: 1 }).width });
        const canvas = document.createElement("canvas");
        canvas.width = Math.floor(viewport.width);
        canvas.height = Math.floor(viewport.height);
        canvas.className = "h-auto w-full rounded-lg border border-slate-200 bg-white";
        canvas.setAttribute("role", "img");
        canvas.setAttribute("aria-label", `Page ${number} of ${pdf.numPages}`);
        await page.render({ canvas, viewport }).promise;
        if (cancelled) return;
        parent.appendChild(canvas);
        setStatus("ready");
      }
      if (!cancelled) setHidden(pdf.numPages - total);
    }

    draw(target).catch((error) => {
      if (cancelled) return;
      console.warn("PDF preview failed", error);
      setStatus("failed");
    });

    return () => {
      cancelled = true;
      void destroy?.();
      target.replaceChildren();
    };
  }, [src]);

  return (
    <>
      {status === "loading" && <p role="status" className="text-sm text-slate-500">Loading preview...</p>}
      {status === "failed" && (
        <p role="alert" className="text-sm text-red-700">
          This PDF could not be previewed. <a href={src} target="_blank" className="link">Open the file</a>
        </p>
      )}
      <div ref={container} className="space-y-3" />
      {hidden > 0 && <p className="text-sm text-slate-500">{hidden} more pages not shown.</p>}
    </>
  );
}
