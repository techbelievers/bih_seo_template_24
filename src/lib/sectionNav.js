// Section links in the navbar ("#price", scrollToSection("price")) only work
// on the home page, where the sections live. On any other page (blog posts)
// they must take the visitor back to "/#price" instead of doing nothing.

export const onHomePage = () => window.location.pathname === "/";

/** Off the home page: go to "/#id" and return true. On it: return false. */
export function leaveForSection(id) {
  if (!id || onHomePage()) return false;
  window.location.assign(`/#${id}`);
  return true;
}

/**
 * Off the home page, plain "#id" anchors in the header would only change the
 * hash. Catch them (capture phase, before the navbar's own handlers) and send
 * the visitor to the home page section instead. Returns a cleanup function.
 */
export function installOffHomeSectionLinks() {
  const onClick = (e) => {
    if (onHomePage() || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey) return;
    const a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || !a.closest("header, nav, [data-site-nav]")) return;
    const id = decodeURIComponent(a.getAttribute("href").slice(1));
    if (!id) return;
    e.preventDefault();
    e.stopPropagation();
    window.location.assign(`/#${id}`);
  };
  document.addEventListener("click", onClick, true);
  return () => document.removeEventListener("click", onClick, true);
}

/**
 * Arriving at "/#id" from another page: sections below the hero mount on
 * demand, so ask them to mount, wait for the target, then scroll to it below
 * the sticky header (re-aligning briefly while images above it load).
 */
export function scrollToHashOnArrival() {
  if (!onHomePage()) return;
  const id = decodeURIComponent(window.location.hash.slice(1));
  if (!id) return;
  window.dispatchEvent(new Event("deferred-sections:mount"));
  let stopped = false;
  const stop = () => (stopped = true);
  ["wheel", "touchmove", "keydown", "pointerdown"].forEach((ev) =>
    window.addEventListener(ev, stop, { once: true, passive: true })
  );
  const align = () => {
    const el = document.getElementById(id);
    if (!el || stopped) return !!el;
    const header = document.querySelector("header");
    const offset = header && getComputedStyle(header).position !== "static" ? header.offsetHeight : 0;
    window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY - offset });
    return true;
  };
  let tries = 0;
  const timer = setInterval(() => {
    if (align() || ++tries > 60) {
      clearInterval(timer);
      [600, 1500, 3000].forEach((ms) => setTimeout(align, ms));
    }
  }, 100);
}
