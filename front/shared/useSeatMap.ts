import { useEffect, useState } from "react";

// The editor and checkout share a 640 × 440 coordinate system.
export function useSeatMap() {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const [fit, setFit] = useState(1);
  const [enlarged, setEnlarged] = useState(false);
  useEffect(() => {
    if (!container) return;
    const observer = new ResizeObserver(([entry]) => {
      setFit(Math.min(1, entry.contentRect.width / 640));
    });
    observer.observe(container);
    return () => observer.disconnect();
  }, [container]);
  return {
    containerRef: setContainer,
    scale: enlarged ? Math.max(1.25, fit * 1.5) : fit,
    toggleZoom: () => setEnlarged((value) => !value),
    enlarged,
  };
}
