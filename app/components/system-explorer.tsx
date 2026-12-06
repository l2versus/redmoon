"use client";

import { useRef, useState, type CSSProperties } from "react";
import { LazyMotion, domAnimation, m, useReducedMotion, type HTMLMotionProps } from "framer-motion";
import { ArchitectureSlice } from "./aios-run";
import { useCircuitMotion } from "./circuit-motion";

type Point = readonly [number, number];
type Step = readonly [label: string, detail: string];
type Flow = { name: string; detail: string; steps: readonly Step[] };

const flows: readonly Flow[] = [
  {
    name: "Produto",
    detail: "Uma solicitação do aplicativo atualiza os registros, dispara notificações e gera um evento mensurável.",
    steps: [
      ["Site e aplicativo", "O cliente inicia uma solicitação pelo produto digital."],
      ["API", "A API autentica a solicitação e valida seus dados."],
      ["Serviço de produto", "O serviço identifica qual operação precisa acontecer."],
      ["Orquestração", "Distribui as tarefas para os serviços responsáveis."],
      ["CRM", "Atualiza o histórico do cliente."],
      ["Analytics", "Registra o evento que mede o uso do produto."],
      ["Notificações", "Prepara o retorno para o usuário."],
      ["Banco de dados", "Persiste os dados da solicitação."],
      ["Auditoria", "Registra o resultado e o contexto da operação."],
      ["Confirmação", "O produto apresenta o resultado da solicitação."],
    ],
  },
  {
    name: "Operação",
    detail: "Uma mudança no CRM sincroniza o ERP e entrega a informação à equipe responsável.",
    steps: [
      ["CRM", "Uma mudança em um registro inicia o fluxo."],
      ["API", "A API valida o evento e identifica sua origem."],
      ["Automação", "Transforma o evento em uma tarefa operacional."],
      ["Orquestração", "Encaminha cada tarefa ao sistema correspondente."],
      ["ERP", "Atualiza o estado da operação."],
      ["Banco de dados", "Armazena o histórico da transação."],
      ["Alertas", "Prepara uma notificação para a equipe."],
      ["Analytics", "Registra o evento para acompanhamento."],
      ["Auditoria", "Mantém o rastro das atualizações."],
      ["Operações empresariais", "A equipe recebe a atualização e pode acompanhar o resultado."],
    ],
  },
  {
    name: "Inteligência",
    detail: "Um pedido entra pelo canal de atendimento. O agente consulta conhecimento e encaminha decisões sensíveis para revisão humana.",
    steps: [
      ["WhatsApp", "O usuário inicia o pedido pelo canal de atendimento."],
      ["Meta Cloud API", "A integração recebe a mensagem e identifica o canal."],
      ["Agente de IA", "Classifica o pedido e identifica os dados necessários."],
      ["Orquestração", "Abre tarefas de contexto, validação e comunicação."],
      ["RAG", "Recupera referências nas fontes autorizadas."],
      ["Políticas", "Valida permissões e identifica quando pedir aprovação."],
      ["Notificações", "Entrega o estado do pedido durante a execução."],
      ["Dados", "Registra contexto e referências consultadas."],
      ["Telemetria", "Mantém o histórico das decisões e etapas para observabilidade."],
      ["Revisão humana", "A pessoa responsável recebe o pedido com o contexto necessário."],
    ],
  },
];

const desktop = {
  width: 1120, height: 315,
  points: [[68, 158], [204, 158], [340, 158], [481, 158], [655, 58], [655, 262], [728, 158], [826, 58], [826, 262], [1042, 158]] as Point[],
};
const mobile = {
  width: 360, height: 580,
  points: [[180, 42], [180, 105], [180, 168], [180, 231], [62, 332], [298, 332], [180, 332], [62, 424], [298, 424], [180, 535]] as Point[],
};
const wires = [
  [0, 1, 0], [1, 2, 1], [2, 3, 2], [3, 4, 3], [3, 5, 3], [3, 6, 3],
  [4, 7, 4], [5, 8, 4], [6, 9, 4], [7, 9, 5], [8, 9, 5],
] as const;
const roles = ["Origem", "Entrada", "Contexto", "Coordenação", "Ramo 01", "Ramo 03", "Ramo 02", "Processamento", "Registro", "Destino"];

function cable([x1, y1]: Point, [x2, y2]: Point, portrait: boolean) {
  if (portrait) {
    const start = y1 + 21;
    const end = y2 - 22;
    const middle = (start + end) / 2;
    return `M${x1} ${start} C${x1} ${middle} ${x2} ${middle} ${x2} ${end}`;
  }
  const start = x1 + 59;
  const end = x2 - 59;
  const middle = (start + end) / 2;
  return `M${start} ${y1} C${middle} ${y1} ${middle} ${y2} ${end} ${y2}`;
}

const silkPress = {
  whileTap: {
    scale: 0.98,
    transition: { ease: [0.4, 0, 0.2, 1], duration: 0.15 },
  },
} satisfies Pick<HTMLMotionProps<"button">, "whileTap">;

function Cables({ portrait }: { portrait?: boolean }) {
  const layout = portrait ? mobile : desktop;
  return (
    <svg className={portrait ? "circuit-wires portrait-wires" : "circuit-wires landscape-wires"}
      viewBox={`0 0 ${layout.width} ${layout.height}`} preserveAspectRatio="none" aria-hidden="true">
      {wires.map(([from, to, order]) => {
        const d = cable(layout.points[from], layout.points[to], Boolean(portrait));
        return (
          <g key={`${from}-${to}`} data-hop={order}>
            <path className="circuit-wire" d={d} />
            <path className="circuit-wire circuit-visited" d={d} />
            <g className="circuit-signal">
              <path className="circuit-pulse" d={d} pathLength="1" />
              <path className="circuit-pulse circuit-spark" d={d} pathLength="1" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}

export function SystemExplorer() {
  const root = useRef<HTMLDivElement>(null);
  const circuit = useRef<HTMLDivElement>(null);
  const replay = useCircuitMotion(root, circuit);
  const reducedMotion = useReducedMotion();
  const [flowIndex, setFlowIndex] = useState(2);
  const [node, setNode] = useState(0);
  const [cutaway, setCutaway] = useState(false);
  const flow = flows[flowIndex];

  return (
    <LazyMotion features={domAnimation}>
    <div className="system-explorer" id="fluxo" ref={root}>
      <div className="system-header">
        <div className="system-controls" role="group" aria-label="Fluxo de integração">
          {flows.map(({ name }, index) => (
            <button key={name} type="button" aria-pressed={flowIndex === index} aria-controls="system-flow"
              onClick={() => { setFlowIndex(index); setNode(0); setCutaway(false); replay.current?.(); }}>{name}</button>
          ))}
        </div>
        <m.button type="button" className="circuit-run" onClick={() => { setCutaway(false); replay.current?.(); }}
          {...(reducedMotion ? {} : silkPress)}>
          <span aria-hidden="true">▷</span> Simular fluxo
        </m.button>
        <button type="button" className="circuit-architecture-toggle" aria-controls="circuit-cutaway"
          aria-expanded={cutaway} onClick={() => setCutaway((visible) => !visible)}>
          {cutaway ? "Fechar arquitetura AIOS" : "Ver arquitetura AIOS"} <span aria-hidden="true">{cutaway ? "−" : "+"}</span>
        </button>
        <a className="circuit-skip" href="#apos-fluxo">Pular fluxo <span aria-hidden="true">↓</span></a>
      </div>
      <div id="system-flow">
        <div className="system-circuit" ref={circuit} data-cutaway-manual={cutaway}
          aria-label="Diagrama interativo da integração">
          <div className="circuit-camera" inert={cutaway}>
          <Cables />
          <Cables portrait />
          <ol className="circuit-nodes">
            {flow.steps.map(([label], index) => {
              const [x, y] = desktop.points[index];
              const [mobileX, mobileY] = mobile.points[index];
              return (
                <li key={index} style={{
                  "--x": `${x / desktop.width * 100}%`,
                  "--y": `${y / desktop.height * 100}%`,
                  "--mobile-x": `${mobileX / mobile.width * 100}%`,
                  "--mobile-y": `${mobileY / mobile.height * 100}%`,
                } as CSSProperties}>
                  <m.button type="button" aria-pressed={node === index} aria-controls="circuit-detail"
                    onClick={() => setNode(index)} {...(reducedMotion ? {} : silkPress)}>
                    <span className="circuit-port" aria-hidden="true" />
                    <span><span className="node-name">{label}</span><small className="node-role">{roles[index]}</small></span>
                  </m.button>
                </li>
              );
            })}
          </ol>
          </div>
          <ArchitectureSlice expanded={cutaway} />
        </div>
        <div className="circuit-transport">
          <span data-circuit-status>Entrada</span>
          <i className="circuit-track" aria-hidden="true" />
        </div>
        <div className="circuit-caption">
          <p>{flow.detail}</p>
          <p id="circuit-detail" aria-live="polite"><strong>{flow.steps[node][0]}</strong> {flow.steps[node][1]}</p>
        </div>
      </div>
    </div>
    <span id="apos-fluxo" className="content-anchor" tabIndex={-1} />
    </LazyMotion>
  );
}
