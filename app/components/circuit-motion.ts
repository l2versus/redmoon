"use client";

import { useRef, type RefObject } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const arrivals = [0, 1, 2, 3, 4, 4, 4, 5, 5, 6];
const messages = ["Entrada", "Validação", "Contexto", "Orquestração", "Execução paralela", "Consolidação", "Fluxo concluído"];
const unit = gsap.utils.clamp(0, 1);
const smooth = gsap.parseEase("sine.inOut");
const shots = [
  [0, 0.11, 0.5, 1],
  [0.18, 0.2, 0.5, 1.38],
  [0.44, 0.43, 0.5, 1.82],
  [0.64, 0.67, 0.44, 1.55],
  [0.84, 0.82, 0.5, 1.28],
  [1, 0.5, 0.5, 1],
];

function cameraAt(progress: number, portrait: boolean) {
  const upper = shots.findIndex(([time]) => time >= progress);
  if (upper < 1) return "none";
  const start = shots[upper - 1];
  const end = shots[upper];
  const mix = smooth((progress - start[0]) / (end[0] - start[0]));
  const interpolate = (index: number) => gsap.utils.interpolate(start[index], end[index], mix);
  const zoom = 1 + (interpolate(3) - 1) * (portrait ? 0.37 : 1);
  const clamp = gsap.utils.clamp(-(zoom - 1) / 2, (zoom - 1) / 2);
  const x = portrait ? 0 : clamp((0.5 - interpolate(1)) * zoom);
  const y = portrait ? clamp((0.5 - (0.12 + progress * 0.75)) * zoom) : clamp((0.5 - interpolate(2)) * zoom);
  return `translate3d(${(x * 100).toFixed(3)}%, ${(y * 100).toFixed(3)}%, 0) scale(${zoom.toFixed(4)})`;
}

export function useCircuitMotion(root: RefObject<HTMLDivElement | null>, board: RefObject<HTMLDivElement | null>) {
  const replay = useRef<(() => void) | null>(null);

  useGSAP(() => {
    if (!root.current || !board.current) return;
    const container = root.current;
    const circuit = board.current;
    const paths = Array.from(circuit.querySelectorAll<SVGGElement>("[data-hop]")).map((edge) => ({
      edge,
      order: Number(edge.dataset.hop),
      signal: edge.querySelector<SVGGElement>(".circuit-signal")!,
    }));
    const nodes = circuit.querySelectorAll<HTMLLIElement>(".circuit-nodes li");
    const camera = circuit.querySelector<HTMLElement>(".circuit-camera")!;
    const portrait = window.matchMedia("(max-width: 940px)");
    const status = container.querySelector<HTMLElement>("[data-circuit-status]");
    let manual: gsap.core.Tween | undefined;
    let phase = -1;
    let sectionOpen = false;

    function draw(progress: number, still = false) {
      const cursor = progress * 6.15;
      const stage = Math.min(Math.floor(cursor), 6);
      const cutaway = still ? 0 : smooth(Math.min(unit((progress - 0.415) / 0.09), unit((0.685 - progress) / 0.075)));
      const isOpen = cutaway >= 0.5;
      for (const { edge, order, signal } of paths) {
        const travel = unit(cursor - order);
        edge.style.setProperty("--wire-lit", String(unit((cursor - order - 0.18) * 1.5)));
        const alpha = still ? 0 : unit(Math.min(travel * 7, (1 - travel) * 6));
        if (alpha > 0) signal.style.setProperty("--signal-travel", String(0.12 - travel * 1.24));
        signal.style.opacity = String(alpha);
      }
      nodes.forEach((node, index) => {
        const arrival = arrivals[index];
        node.style.setProperty("--arrival", String(unit((cursor - arrival + 0.22) * 2.8)));
      });
      container.style.setProperty("--execution-progress", String(progress));
      circuit.style.setProperty("--cutaway-open", cutaway.toFixed(3));
      camera.style.transform = still ? "none" : cameraAt(progress, portrait.matches);
      if (stage !== phase || isOpen !== sectionOpen) {
        phase = stage;
        sectionOpen = isOpen;
        circuit.dataset.phase = String(stage);
        circuit.dataset.cutawayVisible = String(isOpen);
        if (status) status.textContent = isOpen ? "Arquitetura interna" : messages[stage];
      }
    }

    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: reduce)", () => {
      circuit.dataset.reduced = "true";
      draw(1, true);
      replay.current = () => { if (status) status.textContent = "Fluxo concluído"; };
      return () => { delete circuit.dataset.reduced; };
    });
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      const scroll = { progress: 0 };
      const headerHeight = () => (document.querySelector(".site-header")?.getBoundingClientRect().height ?? 0) + 10;
      const availableHeight = window.innerHeight - headerHeight() - 8;
      const target = container.offsetHeight <= availableHeight ? container : circuit;
      const canPin = target.offsetHeight <= availableHeight;
      draw(0);
      const timeline = gsap.timeline({
        scrollTrigger: {
          id: "redmoon-flow",
          trigger: target,
          pin: canPin,
          start: () => canPin ? `top top+=${headerHeight()}` : "top 82%",
          end: () => canPin ? `+=${Math.round(window.innerHeight * 0.86)}` : "bottom 48%",
          scrub: true,
          invalidateOnRefresh: true,
        },
        onUpdate() {
          if (manual?.isActive()) manual.kill();
          draw(scroll.progress);
        },
      });
      timeline.to(scroll, { progress: 1, duration: 0.81, ease: "none" })
        .to(scroll, { progress: 1, duration: 0.19, ease: "none" });
      replay.current = () => {
        manual?.kill();
        const playback = { progress: 0 };
        draw(0);
        manual = gsap.to(playback, {
          progress: 1, duration: 2.55, ease: "none",
          onUpdate: () => draw(playback.progress),
        });
      };
      return () => { manual?.kill(); };
    });
    return () => {
      replay.current = null;
      motion.revert();
    };
  }, { scope: root });

  return replay;
}
