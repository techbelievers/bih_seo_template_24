import { useEffect } from "react";

// Per-post SEO head for blog pages. Without it every post (and its
// prerendered snapshot) carried the home page's title, description and
// canonical, so Google treated posts as duplicates of "/" and showed the
// home page title for them.
//
// Framework-free on purpose: it rewrites the tags already in <head> (the
// static ones from index.html and any react-helmet copies) and keeps them in
// sync while the post is open, so a page never ends up with two different
// descriptions or a canonical pointing at the home page.

const clean = (s) => String(s || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();

export function blogSeoFor(blog, slug, siteHost) {
  if (!blog) return null;
  const host = String(siteHost || "")
    .replace(/^https?:\/\//, "")
    .replace(/^www\./, "")
    .replace(/\/+$/, "");
  const path = `/blogs/${blog.post_slug || slug}/`;
  return {
    title: clean(blog.seo_title) || clean(blog.post_title),
    description: (
      clean(blog.seo_meta_description) ||
      clean(blog.post_content_short) ||
      clean(blog.post_content)
    ).slice(0, 160),
    url: host ? `https://${host}${path}` : path,
    image: blog.post_photo || "",
  };
}

export function useBlogSeo(blog, slug, siteHost) {
  const seo = blogSeoFor(blog, slug, siteHost);
  const key = seo ? JSON.stringify(seo) : "";

  useEffect(() => {
    if (!seo) return;
    const saved = new Map(); // element -> [[attr, original]]
    const created = [];
    const originalTitle = document.title;

    const set = (el, attr, value) => {
      if (!value || el.getAttribute(attr) === value) return;
      if (!saved.has(el)) saved.set(el, []);
      const list = saved.get(el);
      if (!list.some(([a]) => a === attr)) list.push([attr, el.getAttribute(attr)]);
      el.setAttribute(attr, value);
    };
    const ensure = (selector, build) => {
      const found = document.head.querySelectorAll(selector);
      if (found.length) return [...found];
      const el = build();
      document.head.appendChild(el);
      created.push(el);
      return [el];
    };
    const meta = (attr, name) => () => {
      const el = document.createElement("meta");
      el.setAttribute(attr, name);
      return el;
    };

    const apply = () => {
      if (document.title !== seo.title) document.title = seo.title;
      ensure('link[rel="canonical"]', () => {
        const el = document.createElement("link");
        el.setAttribute("rel", "canonical");
        return el;
      }).forEach((el) => set(el, "href", seo.url));
      ensure('meta[name="description"]', meta("name", "description")).forEach((el) =>
        set(el, "content", seo.description)
      );
      ensure('meta[property="og:title"]', meta("property", "og:title")).forEach((el) =>
        set(el, "content", seo.title)
      );
      ensure('meta[property="og:description"]', meta("property", "og:description")).forEach(
        (el) => set(el, "content", seo.description)
      );
      ensure('meta[property="og:url"]', meta("property", "og:url")).forEach((el) =>
        set(el, "content", seo.url)
      );
      ensure('meta[property="og:type"]', meta("property", "og:type")).forEach((el) =>
        set(el, "content", "article")
      );
      if (seo.image) {
        ensure('meta[property="og:image"]', meta("property", "og:image")).forEach((el) =>
          set(el, "content", seo.image)
        );
      }
    };

    apply();
    // react-helmet applies its tags a frame later and may re-add the home
    // page's copies; re-assert ours whenever <head> changes.
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true;
      Promise.resolve().then(() => {
        queued = false;
        apply();
      });
    });
    observer.observe(document.head, { childList: true, subtree: true, attributes: true, characterData: true });

    return () => {
      // Back on the home page (SPA navigation) the original tags return.
      observer.disconnect();
      saved.forEach((list, el) =>
        list.forEach(([attr, value]) =>
          value === null ? el.removeAttribute(attr) : el.setAttribute(attr, value)
        )
      );
      created.forEach((el) => el.remove());
      document.title = originalTitle;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
}
