export const institutionalPages = {
  estudio: {
    label: "Estúdio",
    title: "Engenharia com",
    emphasis: "direção.",
    description: "Somos a Red Moon Software House. Projetamos o software que sustenta produtos e operações.",
  },
  solucoes: {
    label: "Soluções",
    title: "Onde a engenharia",
    emphasis: "faz diferença.",
    description: "Software sob medida, inteligência artificial e integração para produtos e operações que precisam evoluir.",
  },
  tecnologia: {
    label: "Tecnologia",
    title: "Criamos sistemas",
    emphasis: "multiagentes.",
    description: "Desenvolvemos AIOS. A arquitetura da Red Moon reúne mais de 26 agentes, orquestração com OpenClaw e memória em Obsidian.",
  },
  projetos: {
    label: "Projetos",
    title: "Engenharia",
    emphasis: "em cena.",
    description: "Conheça o trabalho da Red Moon a partir das experiências que construímos.",
  },
  contato: {
    label: "Contato",
    title: "Vamos construir",
    emphasis: "o que vem depois?",
    description: "Conte o que precisa evoluir na sua operação ou o produto que você quer lançar.",
  },
} as const;

export type InstitutionalPage = keyof typeof institutionalPages;

export function isInstitutionalPage(value: string): value is InstitutionalPage {
  return Object.hasOwn(institutionalPages, value);
}
