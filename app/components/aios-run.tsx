"use client";

import { useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import "./architecture.css";

gsap.registerPlugin(useGSAP, ScrollTrigger);

const layers = [
  { key: "orchestration", label: "OpenClaw", role: "Orquestração", text: "A camada que coordena o trabalho dos agentes e as ferramentas que cada fluxo aciona.", path: ["Solicitação", "OpenClaw", "Agentes", "Ferramentas"] },
  { key: "memory", label: "Obsidian", role: "Memória", text: "Conhecimento em notas e relações. O contexto fica organizado para consulta e pode ser revisado por quem mantém a base.", path: ["Notas", "Relações", "Contexto", "Agente"] },
  { key: "agents", label: "Agentes", role: "Execução", text: "Mais de 26 agentes na arquitetura da Red Moon, com papéis especializados e acesso à base de conhecimento.", path: ["Intenção", "Seleção", "Execução", "Retorno"] },
] as const;

function AgentField() {
  return (
    <span className="architecture-agent-field" aria-hidden="true">
      {Array.from({ length: 26 }, (_, index) => <i key={index} />)}
    </span>
  );
}

export function ArchitectureSlice({ expanded }: { expanded: boolean }) {
  return (
    <div id="circuit-cutaway" className="circuit-cutaway" data-circuit-cutaway aria-hidden={!expanded}>
      <div className="circuit-cutaway-panel">
        <p className="circuit-cutaway-heading">Dentro da orquestração <span>AIOS / Red Moon</span></p>
        <dl className="circuit-cutaway-layers">
          <div className="cutaway-layer cutaway-orchestration">
            <dt>{layers[0].role}</dt>
            <dd>{layers[0].label}</dd>
          </div>
          <div className="cutaway-layer cutaway-memory">
            <dt>{layers[1].role}</dt>
            <dd>{layers[1].label}</dd>
          </div>
          <div className="cutaway-layer cutaway-agents">
            <dt>{layers[2].role}</dt>
            <dd>26+ agentes</dd>
            <AgentField />
          </div>
        </dl>
      </div>
    </div>
  );
}

export function AiosRun() {
  const root = useRef<HTMLDivElement>(null);
  const [selected, setSelected] = useState(0);
  const active = layers[selected];

  useGSAP(() => {
    const scope = root.current;
    if (!scope) return;
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.fromTo(".aios-path-line", { scaleX: 0 }, {
        scaleX: 1, ease: "none",
        scrollTrigger: { trigger: scope, start: "clamp(top 80%)", end: "clamp(top 35%)", scrub: 0.2 },
      });
      gsap.fromTo(".aios-layer-copy", { y: 9 }, { y: 0, duration: 0.3, ease: "power2.out" });
    }, scope);
    return () => motion.revert();
  }, { scope: root, dependencies: [selected], revertOnUpdate: true });

  return (
    <div className="aios-architecture" ref={root} data-slot="aios-architecture" data-layer={active.key}>
      <div className="aios-topology" role="group" aria-label="Camadas do AIOS">
        {layers.map((layer, index) => (
          <button key={layer.key} type="button" className={`aios-node aios-node-${layer.key}`}
            aria-label={layer.label} aria-pressed={selected === index} aria-controls="aios-layer"
            onClick={() => setSelected(index)}>
            <span className="aios-node-label">{layer.role}</span>
            <span className="aios-node-name">{layer.key === "agents" ? "26+ agentes" : layer.label}</span>
            {layer.key === "agents" && <AgentField />}
          </button>
        ))}
      </div>
      <div className="aios-console">
        <div id="aios-layer" className="aios-layer-copy" aria-live="polite">
          <h3>{active.role}</h3>
          <p>{active.text}</p>
          <div className="aios-path">
            <i className="aios-path-line" aria-hidden="true" />
            <ol>{active.path.map((step) => <li key={step}><i aria-hidden="true" />{step}</li>)}</ol>
          </div>
        </div>
      </div>
    </div>
  );
}
