"use client";

import { useRef } from "react";
import { usePathname } from "next/navigation";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

export function PagePosition() {
  const track = useRef<HTMLSpanElement>(null);
  const path = usePathname();

  useGSAP(() => {
    const element = track.current;
    if (!element) return;
    gsap.fromTo(element, { scaleX: 0 }, {
      scaleX: 1,
      ease: "none",
      scrollTrigger: { start: 0, end: "max", scrub: true },
    });
  }, { dependencies: [path], revertOnUpdate: true });

  return <span ref={track} className="page-position" aria-hidden="true" />;
}
