"use client";

import { useEffect, useRef, useState, type PointerEvent } from "react";
import Link from "next/link";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const angles = [
  { title: "Sobrevoo", video: "/media/aproximacao.mp4", poster: "/media/aproximacao.webp" },
  { title: "Órbita", video: "/media/penumbra.mp4", poster: "/media/penumbra.webp" },
];

function timecode(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  const rest = Math.floor(seconds % 60).toString().padStart(2, "0");
  return `${minutes}:${rest}`;
}

export function ProjectReel({ detailed = false }: { detailed?: boolean }) {
  const root = useRef<HTMLElement>(null);
  const screen = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const manuallyPaused = useRef(false);
  const drag = useRef<{ x: number; y: number; time: number; active: boolean } | null>(null);
  const [index, setIndex] = useState(0);
  const [duration, setDuration] = useState(0);
  const [current, setCurrent] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [failed, setFailed] = useState(false);
  const source = angles[index];

  useEffect(() => {
    const clip = video.current;
    const frame = screen.current;
    if (!clip || !frame) return;
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting && !manuallyPaused.current && !preference.matches) {
        void clip.play().catch(() => {});
      } else {
        clip.pause();
      }
    }, { threshold: 0.16 });
    const pauseIfReduced = () => { if (preference.matches) clip.pause(); };
    observer.observe(frame);
    preference.addEventListener("change", pauseIfReduced);
    return () => {
      observer.disconnect();
      preference.removeEventListener("change", pauseIfReduced);
      clip.pause();
    };
  }, [index]);

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".reel-media", { scale: 1.025, yPercent: -1 }, {
        scale: 1.14, yPercent: 2, ease: "none",
        scrollTrigger: { trigger: screen.current, start: "top bottom", end: "bottom top", scrub: 0.25 },
      });
    }, root.current ?? undefined);
    return () => motion.revert();
  }, { scope: root });

  function seek(next: number) {
    const clip = video.current;
    if (!clip || !Number.isFinite(clip.duration)) return;
    clip.currentTime = gsap.utils.clamp(0, clip.duration, next);
    setCurrent(clip.currentTime);
  }

  function move(event: PointerEvent<HTMLDivElement>) {
    const start = drag.current;
    const clip = video.current;
    if (!start || !clip) return;
    const dx = event.clientX - start.x;
    if (!start.active) {
      if (Math.abs(dx) < 8 || Math.abs(dx) <= Math.abs(event.clientY - start.y)) return;
      start.active = true;
      manuallyPaused.current = true;
      clip.pause();
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    seek(start.time + dx / event.currentTarget.clientWidth * duration);
  }

  return (
    <article className="project-reel" ref={root} data-slot="project-reel">
      <div className="reel-screen" ref={screen}
        onPointerDown={(event) => {
          if (event.button === 0) drag.current = { x: event.clientX, y: event.clientY, time: video.current?.currentTime ?? 0, active: false };
        }}
        onPointerMove={move} onPointerUp={() => { drag.current = null; }} onPointerCancel={() => { drag.current = null; }}>
        <div className="reel-media">
          <video key={index} ref={video} src={source.video} poster={source.poster} width={1280} height={720}
            muted playsInline loop preload="metadata" aria-label={`Vídeo lunar — ${source.title}`}
            onLoadedMetadata={(event) => setDuration(event.currentTarget.duration)}
            onTimeUpdate={(event) => setCurrent(event.currentTarget.currentTime)}
            onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)}
            onError={() => setFailed(true)} />
        </div>
        <div className="reel-title"><p className="eyebrow">Projeto próprio</p><h3>Penumbra</h3></div>
      </div>
      <div className="reel-deck">
        <div className="reel-channels" role="group" aria-label="Plano do filme">
          {angles.map((angle, number) => (
            <button key={angle.title} type="button" aria-pressed={index === number}
              onClick={() => {
                if (index === number) return;
                setCurrent(0); setDuration(0); setPlaying(false); setFailed(false); setIndex(number);
              }}>{angle.title}</button>
          ))}
        </div>
        <button type="button" className="reel-play" disabled={failed}
          onClick={() => {
            const clip = video.current;
            if (!clip) return;
            manuallyPaused.current = !clip.paused;
            if (clip.paused) void clip.play().catch(() => setFailed(true));
            else clip.pause();
          }}>
          <span aria-hidden="true">{playing ? "Ⅱ" : "▷"}</span> {playing ? "Pausar" : "Reproduzir"}
        </button>
        <input aria-label="Posição do vídeo" type="range" min={0} max={duration || 1} step={0.01}
          value={current} disabled={!duration || failed}
          onChange={(event) => {
            manuallyPaused.current = true;
            video.current?.pause();
            seek(event.currentTarget.valueAsNumber);
          }} />
        <span className="reel-time">{timecode(current)} / {timecode(duration)}</span>
      </div>
      <div className="reel-caption">
        <p>{failed ? "O vídeo está indisponível. Troque de plano para tentar novamente." : "Arraste a imagem ou use a linha do tempo para explorar o plano."}</p>
        <Link className="text-link" href={detailed ? "/#inicio" : "/projetos"}>
          {detailed ? "Ver Penumbra" : "Explorar o projeto"} <span aria-hidden="true">↗</span>
        </Link>
      </div>
    </article>
  );
}
