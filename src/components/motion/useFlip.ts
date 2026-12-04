import { useRef, useCallback } from "react";

/**
 * useFlip – FLIP animation helper for list reorders.
 *
 * Usage:
 *   const { listRef, capturePositions, applyFlip } = useFlip<string>();
 *
 *   // Before state update that changes order:
 *   capturePositions();
 *   // After state update + DOM reconciliation:
 *   applyFlip();
 */

const DURATION = 300; // ms

export function useFlip<K extends string | number>() {
  const listRef = useRef<HTMLUListElement>(null);
  const posMap = useRef<Map<K, number>>(new Map());

  const capturePositions = useCallback((selector = "[data-flipkey]") => {
    if (!listRef.current) return;
    const items =
      listRef.current.querySelectorAll<HTMLElement>(selector);
    items.forEach((el) => {
      const key = el.dataset.flipkey as K;
      if (key !== undefined) {
        posMap.current.set(key, el.getBoundingClientRect().top);
      }
    });
  }, []);

  const applyFlip = useCallback(
    (selector = "[data-flipkey]") => {
      if (!listRef.current) return;

      // Respect reduced-motion
      const reduced =
        typeof window !== "undefined" &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (reduced) return;

      requestAnimationFrame(() => {
        if (!listRef.current) return;
        const items =
          listRef.current.querySelectorAll<HTMLElement>(selector);
        items.forEach((el) => {
          const key = el.dataset.flipkey as K;
          const prev = posMap.current.get(key);
          if (prev === undefined) return;
          const curr = el.getBoundingClientRect().top;
          const delta = prev - curr;
          if (Math.abs(delta) < 1) return;

          el.style.transform = `translateY(${delta}px)`;
          el.style.transition = "none";

          requestAnimationFrame(() => {
            el.style.transition = `transform ${DURATION}ms cubic-bezier(0.4,0,0.2,1)`;
            el.style.transform = "";
          });
        });
        posMap.current.clear();
      });
    },
    [],
  );

  return { listRef, capturePositions, applyFlip };
}
