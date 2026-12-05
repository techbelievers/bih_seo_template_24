import { useEffect, useRef, useState } from "react";

/**
 * Placed right after a position:fixed navbar on pages without a full-screen
 * hero (blog posts): reserves the bar's height so the page's own content
 * starts below it instead of being hidden underneath.
 */
export default function FixedNavSpacer({ fallback = 80, background }) {
  const ref = useRef(null);
  const [height, setHeight] = useState(fallback);

  useEffect(() => {
    const measure = () => {
      const spacer = ref.current;
      // Bars shrink once scrolled; keep the at-top height.
      if (!spacer || !spacer.parentElement || window.scrollY > 10) return;
      let bottom = 0;
      // Only the elements rendered before the spacer (the navbar), and only
      // visible top-anchored bars: skips closed mobile-menu overlays.
      for (const sibling of spacer.parentElement.children) {
        if (sibling === spacer) break;
        for (const el of [sibling, ...sibling.querySelectorAll("*")]) {
          const cs = getComputedStyle(el);
          if (cs.position !== "fixed" || cs.visibility === "hidden" || cs.display === "none" || cs.opacity === "0") continue;
          const r = el.getBoundingClientRect();
          if (r.top > 1 || r.height < 24 || r.height > 220 || r.width < window.innerWidth * 0.5) continue;
          bottom = Math.max(bottom, r.bottom);
        }
      }
      if (bottom) setHeight(Math.round(bottom));
    };
    measure();
    // Header data (logo) arrives after mount; re-measure once it settles.
    const timers = [300, 1200].map((ms) => setTimeout(measure, ms));
    window.addEventListener("resize", measure);
    return () => {
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", measure);
    };
  }, []);

  return <div ref={ref} aria-hidden="true" style={{ height, background }} />;
}
