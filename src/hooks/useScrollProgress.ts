import { useEffect, useRef } from "react";

/**
 * Writes how far the element has scrolled through its own height onto it as `--p` (0..1),
 * counted from "top reaches the viewport top" to "bottom reaches the viewport bottom".
 * CSS does the rest, so scrolling never re-renders React. Reduced motion pins `--p` to 1.
 *
 * Every consumer shares one scroll listener and one rAF. Geometry is measured on mount and
 * resize only, never during scroll: a getBoundingClientRect on scroll forces a synchronous
 * reflow per wheel event, which is what made the landing page stutter with a mouse.
 */
type Entry = { el: HTMLElement; top: number; span: number; last: number };

const registry = new Set<Entry>();
let frame = 0;
let listening = false;

const measure = (e: Entry) => {
  const r = e.el.getBoundingClientRect();
  e.top = r.top + window.scrollY;
  e.span = r.height - window.innerHeight;
};

const flush = () => {
  frame = 0;
  const y = window.scrollY;
  registry.forEach((e) => {
    const raw = e.span > 0 ? (y - e.top) / e.span : 1;
    const p = Math.min(1, Math.max(0, Math.round(raw * 1e4) / 1e4));
    if (p !== e.last) {
      e.last = p;
      e.el.style.setProperty("--p", String(p));
    }
  });
};

const schedule = () => {
  if (!frame) frame = requestAnimationFrame(flush);
};

const onResize = () => {
  registry.forEach(measure);
  schedule();
};

export const useScrollProgress = <T extends HTMLElement>() => {
  const ref = useRef<T>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      el.style.setProperty("--p", "1");
      return;
    }

    const entry: Entry = { el, top: 0, span: 0, last: -1 };
    measure(entry);
    registry.add(entry);
    if (!listening) {
      listening = true;
      window.addEventListener("scroll", schedule, { passive: true });
      window.addEventListener("resize", onResize);
    }
    flush();

    return () => {
      registry.delete(entry);
      if (!registry.size && listening) {
        listening = false;
        window.removeEventListener("scroll", schedule);
        window.removeEventListener("resize", onResize);
        if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
        }
      }
    };
  }, []);

  return ref;
};
