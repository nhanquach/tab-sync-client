import { useEffect, useRef } from "react";

/**
 * Writes how far the element has scrolled through its own height onto it as `--p` (0..1),
 * counted from "top reaches the viewport top" to "bottom reaches the viewport bottom".
 * CSS does the rest, so scrolling never re-renders React. Reduced motion pins `--p` to 1.
 */
export const useScrollProgress = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const { top, height } = el.getBoundingClientRect();
      const span = height - window.innerHeight;
      const p = span > 0 ? Math.min(1, Math.max(0, -top / span)) : 1;
      el.style.setProperty("--p", p.toFixed(4));
    };
    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, []);

  return ref;
};
