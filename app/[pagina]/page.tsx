import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AiosRun } from "../components/aios-run";
import { BriefingForm } from "../components/briefing-form";
import { EditorialMotion } from "../components/editorial-motion";
import { SystemExplorer } from "../components/system-explorer";
import { ProjectReel } from "../components/project-reel";
import { institutionalPages, isInstitutionalPage, type InstitutionalPage } from "../lib/pages";

const areas = [
  ["Software sob medida", "Desenhamos a arquitetura, desenvolvemos a aplicação e conectamos o software aos sistemas que a operação já usa.", "Aplicações web e mobile · Arquitetura · APIs"],
  ["Sistemas de negócio", "Construímos e integramos CRM, ERP e ferramentas internas em torno dos processos da empresa.", "CRM e ERP · Dados · Plataformas internas"],
  ["Inteligência artificial", "Implementamos agentes especializados com acesso delimitado a ferramentas, fontes e etapas de revisão.", "Agentes · RAG · AIOS"],
  ["Automação e integração", "Ligamos eventos, regras e sistemas com caminhos de execução que a equipe consegue inspecionar.", "Workflows · Webhooks · Integração de APIs"],
  ["Experiências web", "Criamos sites e plataformas digitais com foco em clareza, acessibilidade e desempenho.", "Produto · Front-end · Design"],
  ["Criação aplicada", "Usamos design, motion e audiovisual quando ajudam uma interface ou experiência a comunicar melhor.", "Direção visual · Motion · Audiovisual"],
];

type Props = { params: Promise<{ pagina: string }> };

export function generateStaticParams() {
  return Object.keys(institutionalPages).map((pagina) => ({ pagina }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { pagina } = await params;
  if (!isInstitutionalPage(pagina)) return {};
  const { label, description } = institutionalPages[pagina];
  return {
    title: `${label} | Red Moon Software House`,
    description,
    alternates: { canonical: `/${pagina}` },
    openGraph: { title: `${label} | Red Moon Software House`, description, url: `/${pagina}` },
  };
}

function PageContent({ page }: { page: InstitutionalPage }) {
  switch (page) {
    case "estudio":
      return (
        <>
          <h2>Construímos <em>possibilidades.</em></h2>
          <p className="body-copy">Emmanuel e André fundaram a Red Moon para reunir engenharia e criação em produtos digitais. A base é software, IA e integração. Design e audiovisual complementam a entrega onde a experiência pede.</p>
          <dl className="route-principles">
            <div><dt>Arquitetura antes da escala</dt><dd>Entender o problema, a operação e os limites do sistema orienta cada escolha técnica.</dd></div>
            <div><dt>Entrega que pode evoluir</dt><dd>Documentação, integrações verificáveis e feedback do uso real sustentam a próxima versão.</dd></div>
          </dl>
        </>
      );
    case "solucoes":
      return (
        <div className="solution-directory">
          {areas.map(([name, description, tags], index) => (
            <details key={name} name="solucoes" open={index === 0}>
              <summary><h2>{name}</h2><span aria-hidden="true">↘</span></summary>
              <p>{description}</p>
              <p className="solution-tags">{tags}</p>
            </details>
          ))}
        </div>
      );
    case "tecnologia":
      return (
        <>
          <AiosRun />
          <div className="route-secondary" data-editorial>
            <i className="editorial-rule" data-editorial-rule aria-hidden="true" />
            <h2>Do pedido à <em>execução.</em></h2>
            <SystemExplorer />
          </div>
        </>
      );
    case "projetos":
      return (
        <>
          <ProjectReel detailed />
          <div className="solution-directory case-notes">
            <details name="penumbra"><summary><h3>Como o scroll controla a Lua</h3><span aria-hidden="true">↘</span></summary>
              <p>O progresso seleciona quadros dos vídeos originais. A composição interpola os quadros adjacentes e libera a experiência para a rolagem normal no fim da sequência.</p>
            </details>
            <details name="penumbra"><summary><h3>Como a identidade aparece</h3><span aria-hidden="true">↘</span></summary>
              <p>O monograma foi isolado do emblema da Red Moon e composto sobre a iluminação lunar. A revelação final é uma assinatura tipográfica em HTML.</p>
            </details>
          </div>
        </>
      );
    case "contato":
      return <div className="route-contact"><BriefingForm /></div>;
  }
}

export default async function InstitutionalRoute({ params }: Props) {
  const { pagina } = await params;
  if (!isInstitutionalPage(pagina)) notFound();
  const page = institutionalPages[pagina];

  return (
    <main id="conteudo" tabIndex={-1} className={`route-page route-${pagina}`}>
      <EditorialMotion>
        <div className="shell">
          <header className="route-hero">
            <p className="eyebrow"><span className="signal-dot" /> {page.label}</p>
            <h1>{page.title}<br /><em>{page.emphasis}</em></h1>
            <p className="body-copy">{page.description}</p>
          </header>
          <div className="route-body" data-editorial>
            <i className="editorial-rule" data-editorial-rule aria-hidden="true" />
            <PageContent page={pagina} />
          </div>
          {pagina !== "contato" && (
            <div className="route-action" data-editorial>
              <i className="editorial-rule" data-editorial-rule aria-hidden="true" />
              <Link className="text-link" href="/contato">Vamos conversar sobre seu projeto <span aria-hidden="true">↗</span></Link>
            </div>
          )}
        </div>
      </EditorialMotion>
    </main>
  );
}
