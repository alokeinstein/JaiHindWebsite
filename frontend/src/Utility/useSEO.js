import { useEffect } from "react";

/**
 * Sets the page <title> and <meta name="description"> dynamically.
 * Also updates the canonical <link> for the current page URL.
 */
export function useSEO({ title, description, canonical }) {
  useEffect(() => {
    if (title) document.title = title;

    if (description) {
      let meta = document.querySelector('meta[name="description"]');
      if (meta) meta.setAttribute("content", description);
    }

    if (canonical) {
      let link = document.querySelector('link[rel="canonical"]');
      if (link) link.setAttribute("href", canonical);
    }
  }, [title, description, canonical]);
}
