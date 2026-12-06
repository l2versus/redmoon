"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference) and (pointer: fine)", () => {
      const lenis = new Lenis({
        lerp: 0.105,
        smoothWheel: true,
        syncTouch: false,
        stopInertiaOnNavigate: true,
      });
      const update = () => lenis.raf(performance.now());
      const cancelForAnchor = (event: MouseEvent) => {
        const anchor = event.composedPath().find((item): item is HTMLAnchorElement => item instanceof HTMLAnchorElement);
        if (!anchor?.hash || anchor.origin !== window.location.origin || anchor.pathname !== window.location.pathname) return;
        lenis.reset();
      };
      lenis.on("scroll", ScrollTrigger.update);
      gsap.ticker.add(update);
      window.addEventListener("click", cancelForAnchor, true);
      return () => {
        window.removeEventListener("click", cancelForAnchor, true);
        gsap.ticker.remove(update);
        lenis.destroy();
      };
    });
    return () => motion.revert();
  }, []);

  return null;
}
