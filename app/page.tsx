import { Penumbra } from "./components/penumbra";
import { Manifesto } from "./components/manifesto";
import { BriefingForm } from "./components/briefing-form";
import { SystemExplorer } from "./components/system-explorer";
import { AiosRun } from "./components/aios-run";
import { ProjectReel } from "./components/project-reel";

const services = [
  ["Software Engineering", "Software sob medida, aplicações web e mobile e arquiteturas preparadas para evolução."],
  ["Business Systems", "CRM, ERP e plataformas que conectam a operação e consolidam dados."],
  ["Artificial Intelligence", "Agentes autônomos e ecossistemas de IA para tarefas, conhecimento e decisões com supervisão."],
  ["Automation & Integration", "APIs, integrações entre sistemas e automação de processos empresariais."],
  ["Web Experiences", "Sites e plataformas digitais que combinam produto, performance e experiência de uso."],
  ["Creative & Audiovisual", "Design, motion e produção audiovisual a serviço de produtos e interfaces."],
];

const aios = [
  ["Agentes especializados", "Papéis, ferramentas e permissões definidos para cada tarefa."],
  ["Orquestração e workflows", "Regras de encaminhamento, integrações e etapas de revisão humana."],
  ["Memória e RAG", "Contexto e recuperação de conhecimento a partir de fontes autorizadas."],
  ["Observabilidade", "Rastreio, monitoramento e avaliação de cada execução."],
];


export default function Home() {
  return (
    <>
      <main id="inicio">
        <Penumbra />
        <span id="conteudo" className="content-anchor" tabIndex={-1} />
        <Manifesto />
        <section id="servicos" className="services section-spacing">
          <div className="shell">
            <p className="eyebrow"><span className="signal-dot" /> Soluções</p>
            <h2>Engenharia para<br /><em>problemas reais.</em></h2>
            <ol className="service-grid">
              {services.map(([name, body], index) => (
                <li key={name}>
                  <span className="service-number" aria-hidden="true">0{index + 1}</span>
                  <h3>{name}</h3>
                  <p>{body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>
        <section id="ecossistema" className="ecosystem section-spacing" aria-labelledby="ecosystem-title">
          <div className="shell">
            <p className="eyebrow"><span className="signal-dot" /> Ecossistema</p>
            <SystemExplorer />
            <h2 id="ecosystem-title">Os sistemas<br /><em>operam juntos.</em></h2>
          </div>
        </section>
        <section id="aios" className="aios section-spacing">
          <div className="shell">
            <div className="aios-layout grid md:grid-cols-2">
              <div>
                <p className="eyebrow"><span className="signal-dot" /> AIOS</p>
                <h2>Desenvolvemos<br /><em>AIOS.</em></h2>
                <p className="body-copy">Nossa arquitetura reúne mais de 26 agentes. OpenClaw coordena a execução e Obsidian organiza a memória.</p>
              </div>
              <dl>
                {aios.map(([name, body]) => (
                  <div key={name}><dt>{name}</dt><dd>{body}</dd></div>
                ))}
              </dl>
            </div>
            <AiosRun />
          </div>
        </section>
        <section id="portfolio" className="portfolio section-spacing">
          <div className="shell">
            <p className="eyebrow"><span className="signal-dot" /> Portfólio</p>
            <h2>Engenharia <em>em cena.</em></h2>
            <ProjectReel />
          </div>
        </section>
        <section id="sobre" className="about section-spacing">
          <div className="shell about-layout grid md:grid-cols-2">
            <div>
              <p className="eyebrow"><span className="signal-dot" /> Sobre nós</p>
              <h2>Quem constrói <em>a Red Moon.</em></h2>
            </div>
            <div>
              <p className="body-copy">Somos uma software house fundada por Emmanuel e André. Engenharia, IA e integração definem o que construímos. Design e criação audiovisual ampliam o que esses produtos podem comunicar.</p>
              <ul className="founders" aria-label="Fundadores">
                <li>Emmanuel</li>
                <li>André</li>
              </ul>
            </div>
          </div>
        </section>
        <section id="contato" className="contact section-spacing">
          <div className="shell contact-layout grid md:grid-cols-2">
            <div>
              <p className="eyebrow"><span className="signal-dot" /> Contato</p>
              <h2>Vamos construir <em>o que vem depois?</em></h2>
              <p className="body-copy">Conte o que precisa evoluir na sua operação ou o produto que você quer lançar.</p>
            </div>
            <BriefingForm />
          </div>
        </section>
      </main>
    </>
  );
}
