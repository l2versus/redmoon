"use client";

import { useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bindAtlas } from "../lib/frame-atlas";
import { lunarScenes } from "../lib/cinematic";
import styles from "./manifesto.module.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);
const { atlas } = lunarScenes.approach;

export function Manifesto() {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const frame = useRef<HTMLCanvasElement>(null);

  useGSAP(() => {
    if (!section.current || !stage.current || !frame.current) return;
    const root = section.current;
    const scene = stage.current;
    const canvas = frame.current;
    const motion = gsap.matchMedia();
    motion.add({
      wide: "(prefers-reduced-motion: no-preference) and (min-height: 610px) and (width > 760px)",
      compact: "(prefers-reduced-motion: no-preference) and (min-height: 610px) and (width <= 760px)",
    }, ({ conditions }) => {
      const film = bindAtlas(canvas, atlas);
      const camera = { frame: 0 };
      const compact = Boolean(conditions?.compact);
      const headerHeight = () => document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0;

      gsap.set("[data-manifesto-camera]", { scale: 1, xPercent: 10, yPercent: -3, rotation: -7 });
      gsap.set("[data-manifesto-payoff]", { autoAlpha: 0, yPercent: 76 });
      gsap.set("[data-manifesto-progress]", { scaleX: 0 });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          id: "redmoon-manifesto",
          trigger: root,
          pin: scene,
          start: () => `top top+=${headerHeight()}`,
          end: () => `+=${Math.round(window.innerHeight * (compact ? 0.7 : 0.83))}`,
          scrub: compact ? 0.16 : true,
          invalidateOnRefresh: true,
          onEnter: () => film?.update(camera.frame),
          onEnterBack: () => film?.update(camera.frame),
        },
        onUpdate: () => {
          if (camera.frame > 0) film?.update(camera.frame);
        },
      });

      timeline
        .addLabel("sobrevoo", 0)
        .addLabel("aproximacao", 0.28)
        .addLabel("revelacao", 0.62)
        .to(camera, { frame: 0.7, duration: 0.87 }, "sobrevoo")
        .to("[data-manifesto-progress]", { scaleX: 1, duration: 0.87 }, "sobrevoo")
        .to("[data-manifesto-camera]", {
          scale: compact ? 1.43 : 1.61,
          xPercent: compact ? -9 : -15,
          yPercent: compact ? 3 : 11,
          rotation: 7,
          duration: 0.62,
          ease: "sine.inOut",
        }, "sobrevoo")
        .to("[data-manifesto-premise]", {
          xPercent: compact ? -2 : -5,
          scale: compact ? 0.86 : 0.79,
          color: "#d0c3bd",
          duration: 0.38,
          ease: "power2.inOut",
        }, "aproximacao")
        .to("[data-manifesto-payoff]", { autoAlpha: 1, yPercent: 0, duration: 0.32, ease: "power2.out" }, 0.36)
        .to("[data-manifesto-camera]", {
          scale: compact ? 1.16 : 1.24,
          xPercent: compact ? 3 : -3,
          yPercent: 2,
          rotation: 1,
          duration: 0.25,
          ease: "sine.inOut",
        }, "revelacao")
        .to(camera, { frame: 0.7, duration: 0.13 }, 0.87);

      return () => film?.destroy();
    }, root);
    return () => motion.revert();
  }, { scope: section });

  return (
    <section id="manifesto" ref={section} className={styles.root} tabIndex={-1}>
      <div ref={stage} className={styles.stage}>
        <div className={styles.backdrop} aria-hidden="true">
          <div className={styles.camera} data-manifesto-camera>
            <Image className={styles.poster} src="/media/manifesto-horizonte.webp" alt="" fill sizes="100vw" />
            <canvas ref={frame} width={atlas.width} height={atlas.height} />
          </div>
        </div>
        <div className={`shell ${styles.content}`}>
          <p className="eyebrow"><span className="signal-dot" /> Manifesto</p>
          <h2 className={styles.title} aria-label="Não criamos apenas tecnologia. Construímos possibilidades.">
            <span className={styles.line}><span data-manifesto-premise>Não criamos apenas tecnologia.</span></span>
            <span className={styles.line}><em data-manifesto-payoff>Construímos possibilidades.</em></span>
          </h2>
          <p className="body-copy">Projetamos, desenvolvemos e integramos soluções digitais para operações que precisam evoluir. Da arquitetura à experiência de uso, construímos o software que sustenta o produto.</p>
          <Link className="text-link" href="/solucoes">Explore nossas soluções <span aria-hidden="true">↗</span></Link>
        </div>
        <div className={styles.progress} aria-hidden="true"><span data-manifesto-progress /></div>
      </div>
    </section>
  );
}
