# Red Moon Software House

Site institucional em Next.js com a abertura cinematográfica Penumbra.

## Rodar localmente

```sh
npm ci
npm run dev
```

Abra `http://localhost:3000`. Para validar o projeto:

```sh
npm run typecheck
npm run build
npx playwright install chromium
npm test
```

No Windows, use `npm.cmd` se o PowerShell bloquear o script `npm.ps1`. Se já tiver Chrome instalado, os testes aceitam a variável `REDMOON_BROWSER_CHANNEL=chrome`. As capturas ficam em `.local/visual/`.

O site tem rotas próprias para Estúdio (`/estudio`), Soluções (`/solucoes`), Tecnologia (`/tecnologia`), Projetos (`/projetos`) e Contato (`/contato`). Na página Tecnologia, a sequência do diagrama segue a rolagem e pode ser repetida pelo botão Simular fluxo.

## Penumbra

`app/components/penumbra.tsx` fixa o palco com ScrollTrigger. O progresso da timeline seleciona diretamente os quadros de vídeo, empacotados em folhas WebP de seis quadros e exibidos em Canvas. O carregador busca a folha atual e as adjacentes. O campo estelar em Three.js entra sob demanda e tem uma alternativa em CSS. A preferência por movimento reduzido ativa o pôster e a leitura em fluxo.

O catálogo em `app/lib/cinematic.ts` registra os capítulos do roteiro e os planos de Terra, cidade, janela e programador. Quando chegarem os novos planos, a montagem entra entre Beyond e a revelação da assinatura. A versão atual percorre o material lunar e segue para a revelação.

As fontes originais permanecem na raiz. As versões servidas em `public/media` usam H.264 e WebP. O monograma PNG foi isolado do emblema original, mantendo as proporções. O quadro usado no Manifesto vem do trecho inicial do vídeo de referência, antes dos textos e da marca gravados.

## Contato

O formulário valida os campos no navegador e no servidor. Sem um CRM configurado, prepara uma mensagem para revisar e enviar no aplicativo de e-mail, com destino a `contato@redmoon.com.br`. A rota `/api/contato` aceita a configuração `REDMOON_CRM_WEBHOOK` para um endpoint HTTPS que recebe o briefing em JSON e, se necessário, `REDMOON_CRM_TOKEN` para autenticação Bearer.
