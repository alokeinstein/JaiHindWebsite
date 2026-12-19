import { useLayoutEffect, useRef } from "react";

export const clamp = n => Math.max(0, Math.min(1, n));
export function ease(n) {
  const x = clamp(n);
  return x * x * (3 - 2 * x);
}

// The runway is the distance the sticky stage can travel. No virtual scroll.
export function useScene(paint, top = 80) {
  const root = useRef(null);
  const draw = useRef(paint);
  useLayoutEffect(() => { draw.current = paint; });
  useLayoutEffect(() => {
    const el = root.current;
    if (!el || !window.IntersectionObserver || !window.ResizeObserver) return;
    const stage = el.firstElementChild;
    const motion = matchMedia("(prefers-reduced-motion: no-preference) and (min-height: 670px)");
    let frame, visible = false;
    function update() {
      frame = 0;
      const rect = el.getBoundingClientRect();
      const distance = rect.height - stage.offsetHeight;
      if (distance > 0 && motion.matches) {
        draw.current(clamp((top - rect.top) / distance), stage);
      }
    }
    function queue() {
      if (visible && !frame && motion.matches) frame = requestAnimationFrame(update);
    }
    function configure() {
      el.classList.toggle("directed", motion.matches);
      if (!motion.matches) {
        draw.current(0,stage);
        el.querySelectorAll("[inert]").forEach(n=>n.inert=false);
      } else update();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      if (visible) {
        window.addEventListener("scroll", queue, { passive: true });
        queue();
      } else window.removeEventListener("scroll", queue);
    }, { rootMargin: "200px" });
    const resize = new ResizeObserver(queue);
    resize.observe(el);
    resize.observe(stage);
    observer.observe(el);
    motion.addEventListener("change", configure);
    configure();
    return () => {
      observer.disconnect();
      resize.disconnect();
      motion.removeEventListener("change", configure);
      window.removeEventListener("scroll", queue);
      cancelAnimationFrame(frame);
    };
  }, [top]);
  return root;
}
