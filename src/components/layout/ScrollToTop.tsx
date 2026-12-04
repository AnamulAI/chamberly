import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/**
 * ScrollToTop
 *
 * On every route change:
 * - If the URL has a hash (e.g. /#about), scrolls smoothly to that element
 *   with an offset for the sticky header (64 px).
 * - Otherwise, scrolls to the top of the page instantly.
 *
 * Respects prefers-reduced-motion: when the user has opted out of motion,
 * all scrolls are instant.
 */
export default function ScrollToTop() {
  const { pathname, hash } = useLocation();

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (hash) {
      // Give the page a tick to render the target element before scrolling.
      const id = hash.slice(1);
      const raf = requestAnimationFrame(() => {
        const el = document.getElementById(id);
        if (el) {
          const HEADER_OFFSET = 72; // sticky header height + gap
          const top =
            el.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
          window.scrollTo({ top, behavior: reduced ? "instant" : "smooth" });
        }
      });
      return () => cancelAnimationFrame(raf);
    } else {
      window.scrollTo({ top: 0, behavior: "instant" });
    }
  }, [pathname, hash]);

  return null;
}
