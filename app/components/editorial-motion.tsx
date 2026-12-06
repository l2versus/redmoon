"use client";

import { useRef, type ReactNode } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function EditorialMotion({ children }: { children: ReactNode }) {
  const body = useRef<HTMLDivElement>(null);
  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const groups = gsap.utils.toArray<HTMLElement>("[data-editorial]");
      for (const group of groups) {
        const rule = group.querySelector("[data-editorial-rule]");
        if (!rule) continue;
        gsap.fromTo(rule, { scaleX: 0.05 }, {
          scaleX: 1,
          ease: "none",
          scrollTrigger: { trigger: group, start: "clamp(top 86%)", end: "clamp(top 42%)", scrub: 0.2 },
        });
      }
    }, body.current ?? undefined);
    return () => motion.revert();
  }, { scope: body });
  return <div ref={body}>{children}</div>;
}
