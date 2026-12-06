"use client";

import { useRef, type MouseEvent } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Monogram } from "./brand";
import { chapters, lunarScenes } from "../lib/cinematic";
import { bindAtlas } from "../lib/frame-atlas";

gsap.registerPlugin(useGSAP, ScrollTrigger);

function scrollToReveal(event: MouseEvent<HTMLAnchorElement>) {
  if (event.button !== 0 || event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return;
  const stop = document.getElementById("revelacao");
  if (!stop) return;
  event.preventDefault();
  if (window.location.hash !== "#revelacao") window.history.pushState(null, "", "#revelacao");
  stop.scrollIntoView({ behavior: "smooth", block: "start" });
}

export function Penumbra() {
  const section = useRef<HTMLElement>(null);
  const opening = useRef<HTMLCanvasElement>(null);
  const approach = useRef<HTMLCanvasElement>(null);
  const space = useRef<HTMLCanvasElement>(null);
  const progressLabel = useRef<HTMLSpanElement>(null);

  useGSAP(() => {
    const root = section.current;
    const openingCanvas = opening.current;
    const approachCanvas = approach.current;
    const spaceCanvas = space.current;
    if (!root || !openingCanvas || !approachCanvas || !spaceCanvas) return;

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const stage = root.querySelector<HTMLElement>(".stage");
      if (!stage) return;
      const first = bindAtlas(openingCanvas, lunarScenes.penumbra.atlas);
      const second = bindAtlas(approachCanvas, lunarScenes.approach.atlas);
      first?.update(0);
      let spaceFlight: ReturnType<typeof import("../lib/space-flight").createSpaceFlight>;
      let loadingSpace = false;
      let active = true;
      let spacePosition = 0;
      const frames = { opening: 0, approach: 0 };
      const updateProgress = gsap.quickSetter("[data-progress-fill]", "scaleX");
      const position = { value: 0 };

      gsap.set("[data-followup]", { autoAlpha: 0 });
      gsap.set("[data-followup] [data-line]", { yPercent: 104 });
      gsap.set("[data-approach], [data-lunar-mark], [data-space]", { autoAlpha: 0 });

      const timeline = gsap.timeline({
        defaults: { ease: "none" },
        scrollTrigger: {
          trigger: root,
          start: "top top",
          end: "bottom bottom",
          pin: stage,
          pinSpacing: false,
          scrub: window.matchMedia("(pointer: fine)").matches ? true : 0.18,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          if (position.value >= 0.19 && !loadingSpace) {
            loadingSpace = true;
            void import("../lib/space-flight").then(({ createSpaceFlight }) => {
              if (!active) return;
              spaceFlight = createSpaceFlight(spaceCanvas);
              spaceFlight?.update(spacePosition);
            }).catch(() => { /* the CSS star field remains visible */ });
          }
          spacePosition = gsap.utils.clamp(0, 1, (position.value - 0.25) / 0.39);
          if (position.value > 0.25 && position.value < 0.68) spaceFlight?.update(spacePosition);
          first?.update(frames.opening);
          if (position.value >= 0.23 || approachCanvas.hasAttribute("data-frame")) {
            second?.update(frames.approach);
          }
          updateProgress(position.value);
          const label = progressLabel.current;
          if (label) label.textContent = `${Math.round(position.value * 100).toString().padStart(2, "0")}%`;
        },
      });

      timeline
        .addLabel(chapters.origin.id, 0)
        .addLabel(chapters.beyond.id, 0.48)
        .addLabel(chapters.reveal.id, 0.79)
        .to(position, { value: 1, duration: 1 }, 0)
        .to(frames, { opening: 1, duration: 0.55 }, chapters.origin.id)
        .to("[data-lunar-mark]", { autoAlpha: 0.88, duration: 0.19 }, 0.13)
        .to("[data-orbit]", { scale: 1.1, xPercent: -2, yPercent: 1.5, duration: 0.3, ease: "sine.inOut" }, 0.02)
        .to(".stage-grid", { xPercent: -2.5, yPercent: 2, duration: 0.66 }, 0)
        .to("[data-orbit]", { scale: 0.77, xPercent: 5, yPercent: -3, duration: 0.34, ease: "sine.inOut" }, 0.32)
        .to("[data-intro] [data-line]", { yPercent: -105, stagger: 0.013, duration: 0.12 }, 0.32)
        .to("[data-intro]", { autoAlpha: 0, duration: 0.08 }, 0.39)
        .to("[data-lunar-mark]", { autoAlpha: 0, duration: 0.15 }, 0.42)
        .to("[data-orbit]", { autoAlpha: 0, duration: 0.2, ease: "sine.inOut" }, 0.43)
        .to("[data-space]", { autoAlpha: 0.9, duration: 0.18 }, 0.29)
        .to("[data-space]", { autoAlpha: 0.23, duration: 0.18 }, 0.49)
        .fromTo("[data-approach]", { scale: 1.015, yPercent: -1 }, { scale: 1.12, yPercent: 2, duration: 0.54, ease: "none" }, 0.46)
        .to("[data-approach]", { autoAlpha: 0.86, duration: 0.24, ease: "sine.inOut" }, 0.43)
        .to(frames, { approach: 1, duration: 0.50 }, 0.50)
        .to("[data-followup='approach']", { autoAlpha: 1, duration: 0.08 }, chapters.beyond.id)
        .to("[data-followup='approach'] [data-line]", { yPercent: 0, stagger: 0.012, duration: 0.085 }, chapters.beyond.id)
        .to("[data-followup='approach']", { autoAlpha: 0, y: -18, duration: 0.10 }, 0.69)
        .to("[data-approach]", { autoAlpha: 0.27, duration: 0.17 }, 0.74)
        .to("[data-followup='identity']", { autoAlpha: 1, duration: 0.14 }, chapters.reveal.id)
        .to("[data-followup='identity'] [data-line]", { yPercent: 0, duration: 0.15 }, chapters.reveal.id);

      return () => {
        active = false;
        first?.destroy();
        second?.destroy();
        spaceFlight?.destroy();
        if (progressLabel.current) progressLabel.current.textContent = "00%";
      };
    }, root);
    return () => motion.revert();
  }, { scope: section });

  return (
    <section ref={section} className="penumbra" aria-labelledby="penumbra-title">
      <span id="revelacao" className="reveal-anchor" aria-hidden="true" />
      <div className="stage">
        <div className="stage-grid" aria-hidden="true" />
        <div className="space-flight" data-space aria-hidden="true"><canvas ref={space} /></div>
        <div className="lunar-approach" data-approach aria-hidden="true">
          <Image src={lunarScenes.approach.poster} alt="" fill sizes="100vw" />
          <canvas ref={approach} width={lunarScenes.approach.atlas.width} height={lunarScenes.approach.atlas.height} />
        </div>
        <div className="orbit" data-orbit aria-hidden="true">
          <div className="orbit-line orbit-outer" />
          <div className="orbit-line orbit-inner" />
          <div className="orbit-cross cross-top" />
          <div className="orbit-cross cross-bottom" />
          <div className="moon">
            <Image src={lunarScenes.penumbra.poster} alt="" fill preload sizes="(max-width: 760px) 95vw, 60vw" />
            <canvas ref={opening} width={lunarScenes.penumbra.atlas.width} height={lunarScenes.penumbra.atlas.height} />
          </div>
          <div className="lunar-mark" data-lunar-mark><Monogram /></div>
        </div>
        <div className="stage-vignette" aria-hidden="true" />
        <div className="shell stage-inner">
          <div className="stage-copy" data-intro>
            <p className="eyebrow"><span className="signal-dot" /> Penumbra</p>
            <h1 id="penumbra-title" aria-label={chapters.origin.text}>
              <span className="reveal-line"><span data-line>Toda grande</span></span>
              <span className="reveal-line"><span data-line>transformação</span></span>
              <span className="reveal-line"><em data-line>começa com uma ideia.</em></span>
            </h1>
            <p className="stage-description">Red Moon Software House</p>
            <a className="scroll-link" href="#revelacao" onClick={scrollToReveal}><span aria-hidden="true">↓</span> Rolar para revelar</a>
          </div>
          <div className="stage-copy followup" data-followup="approach">
            <p className="eyebrow"><span className="signal-dot" /> Beyond</p>
            <p className="scene-heading">
              <span className="sr-only">{chapters.beyond.text}</span>
              <span className="reveal-line" aria-hidden="true"><span data-line>Mas uma ideia</span></span>
              <span className="reveal-line" aria-hidden="true"><span data-line>só ganha força</span></span>
              <span className="reveal-line" aria-hidden="true"><em data-line>quando sai do papel.</em></span>
            </p>
          </div>
          <div className="stage-copy followup identity" data-followup="identity">
            <Monogram className="identity-mark" />
            <p className="scene-heading"><span className="reveal-line"><span data-line>RED MOON</span></span></p>
            <p className="eyebrow">Software House</p>
            <p className="identity-message">{chapters.reveal.text}</p>
            <a href="#manifesto" className="button">Conheça o estúdio <span aria-hidden="true">↓</span></a>
          </div>
          <div className="stage-bottom" aria-hidden="true">
            <span>RED MOON STUDIO</span>
            <span className="stage-track"><i data-progress-fill /></span>
            <span ref={progressLabel}>00%</span>
          </div>
        </div>
      </div>
      <div className="motion-summary">
        <div className="shell">
          <Monogram className="identity-mark" />
          <p>{chapters.beyond.text}</p>
          <p>{chapters.reveal.text}</p>
          <a href="#manifesto" className="button">Conheça o estúdio <span aria-hidden="true">↓</span></a>
        </div>
      </div>
    </section>
  );
}
