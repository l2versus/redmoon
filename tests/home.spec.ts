import { expect, test, type Page } from "@playwright/test";

const sizes = [
  { width: 390, height: 844, isMobile: true },
  { width: 768, height: 1024, isMobile: true },
  { width: 1440, height: 900, isMobile: false },
  { width: 1920, height: 1080, isMobile: false },
];

async function currentFrame(page: Page, selector: string) {
  return Number(await page.locator(selector).getAttribute("data-frame") ?? -1);
}

async function moveThroughFilm(page: Page, progress: number, useTouchScroll: boolean) {
  const scroll = await page.locator(".penumbra").evaluate((section) => ({
    distance: section.getBoundingClientRect().height - section.querySelector(".stage")!.getBoundingClientRect().height,
    current: window.scrollY,
  }));
  const destination = Math.round(scroll.distance * progress);
  if (useTouchScroll) {
    await page.evaluate((top) => window.scrollTo(0, top), destination);
  } else {
    await page.mouse.wheel(0, destination - scroll.current);
  }
}

for (const { width, height, isMobile } of sizes) {
  test.describe(`${width} × ${height}`, () => {
    test.use({ viewport: { width, height }, isMobile, hasTouch: isMobile });

    test("Penumbra, navegação e integração visual", async ({ page, browserName }, testInfo) => {
      const errors: string[] = [];
      const frameRequests = new Set<string>();
      const capture = (stage: string, selector?: string) => {
        const options = { path: `.local/visual/${browserName === "webkit" ? "webkit-" : ""}${width}-${stage}.png` };
        return selector ? page.locator(selector).screenshot(options) : page.screenshot(options);
      };
      page.on("pageerror", (error) => errors.push(error.message));
      page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
      page.on("response", (response) => {
        if (response.url().includes("/media/") && response.status() >= 400) errors.push(response.url());
      });
      page.on("request", (request) => {
        if (request.url().includes("/media/frames/")) frameRequests.add(new URL(request.url()).pathname);
      });

      await page.goto("/", { waitUntil: "domcontentloaded" });
      await expect(page.getByRole("heading", { name: "Toda grande transformação começa com uma ideia." })).toBeVisible();
      await page.evaluate(() => document.fonts.ready.then(() => undefined));
      const opening = ".moon canvas";
      const approach = ".lunar-approach canvas";
      await expect(page.locator(opening)).toHaveAttribute("data-frame", "0");
      expect(await currentFrame(page, approach)).toBe(-1);
      expect([...frameRequests].length).toBeGreaterThan(0);
      expect([...frameRequests].every((url) => url.includes("/origem/"))).toBe(true);
      await capture("origem");

      const useTouchScroll = browserName === "webkit" && isMobile;
      await moveThroughFilm(page, 0.28, useTouchScroll);
      await expect.poll(() => currentFrame(page, opening)).toBeGreaterThan(33);
      await expect(page.locator("[data-lunar-mark]")).toBeVisible();
      const pinnedTop = await page.locator(".stage").evaluate((stage) => stage.getBoundingClientRect().top);
      expect(Math.abs(pinnedTop)).toBeLessThan(3);
      expect(await page.locator("header").evaluate((header) => header.getBoundingClientRect().top)).toBe(0);
      await expect.poll(() => currentFrame(page, opening)).toBe(41);
      const frame = await currentFrame(page, opening);
      await capture("monograma");
      expect(await currentFrame(page, opening)).toBe(frame);

      await moveThroughFilm(page, 0.65, useTouchScroll);
      await expect.poll(() => currentFrame(page, approach)).toBeGreaterThan(44);
      await expect(page.getByText("quando sai do papel.", { exact: true })).toBeVisible();
      await capture("beyond");
      await moveThroughFilm(page, 0.13, useTouchScroll);
      await expect.poll(() => currentFrame(page, opening)).toBeLessThan(frame - 10);
      await expect.poll(() => currentFrame(page, approach)).toBe(0);

      await moveThroughFilm(page, 0.93, useTouchScroll);
      await expect(page.getByRole("link", { name: "Conheça o estúdio" })).toBeVisible();
      await capture("identidade");
      await page.getByRole("link", { name: "Conheça o estúdio" }).click();
      await expect(page).toHaveURL(/#manifesto$/);
      await expect(page.getByRole("heading", { name: /Não criamos apenas tecnologia/ })).toBeInViewport();
      await capture("manifesto", "#manifesto");

      const operation = page.getByRole("button", { name: "Operação" });
      await operation.click();
      await expect(operation).toHaveAttribute("aria-pressed", "true");
      await expect(page.getByText("Operações empresariais", { exact: true })).toBeVisible();
      await page.getByRole("button", { name: "Inteligência" }).click();
      await expect(page.locator("#system-flow").getByText("Revisão humana", { exact: true })).toBeVisible();
      await page.locator("#system-flow").getByRole("button", { name: "Orquestração" }).click();
      await expect(page.locator("#circuit-detail")).toHaveText(/Abre tarefas de contexto/);
      await page.getByRole("button", { name: "Simular fluxo" }).click();
      expect(await page.locator(".circuit-pulse").count()).toBeGreaterThan(0);
      const branch = page.locator(".circuit-wires:visible [data-hop='3'] > g").first();
      await expect.poll(() => branch.evaluate((signal) => Number(getComputedStyle(signal).opacity)),
        { intervals: [35, 40, 55], timeout: 2800 }).toBeGreaterThan(0.4);
      await page.locator("#ecossistema").getByRole("heading").scrollIntoViewIfNeeded();
      await capture("ecossistema", "#ecossistema");

      await page.getByRole("button", { name: "Obsidian" }).click();
      await expect(page.locator("#aios-layer")).toHaveText(/Conhecimento em notas e relações/);
      await capture("aios-memoria", ".aios-architecture");

      for (const id of ["servicos", "aios", "portfolio", "sobre", "contato"]) {
        const heading = page.locator(`#${id} h2`);
        await heading.scrollIntoViewIfNeeded();
        await expect(heading).toBeInViewport();
        await capture(id, `#${id}`);
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      await page.locator("header").getByRole("link", { name: "Começar um projeto" }).click();
      await expect(page).toHaveURL(/\/contato$/);
      await page.locator("header").getByRole("link", { name: /Red Moon Software House, início/ }).click();
      await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
      expect(errors).toEqual([]);
      await testInfo.attach("carregamento", {
        body: JSON.stringify(await page.evaluate(() => performance.getEntriesByType("navigation").map(
          (entry) => ({ domReadyMs: (entry as PerformanceNavigationTiming).domContentLoadedEventEnd }),
        ))),
        contentType: "application/json",
      });
    });
  });
}

test("movimento reduzido, SEO e briefing local", async ({ page, request }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  const media: string[] = [];
  page.on("request", (request) => { if (request.url().includes("/media/frames/")) media.push(request.url()); });
  await page.goto("/");
  expect(await page.locator(".stage").evaluate((hero) => getComputedStyle(hero).position)).toBe("relative");
  expect(media).toEqual([]);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://redmoon.com.br");
  expect((await request.get("/sitemap.xml")).ok()).toBe(true);
  expect((await request.get("/robots.txt")).ok()).toBe(true);
  expect((await request.post("/api/contato", { data: { name: "", email: "inválido" } })).status()).toBe(400);

  await page.getByRole("button", { name: "Simular fluxo" }).click();
  await expect(page.locator(".system-circuit")).toHaveAttribute("data-reduced", "true");
  await expect(page.locator("[data-circuit-status]")).toHaveText("Fluxo concluído");
  await page.getByRole("button", { name: "Ver arquitetura AIOS" }).click();
  await expect(page.locator("[data-circuit-cutaway]")).toContainText("OpenClaw");
  await expect(page.locator(".system-circuit")).toHaveAttribute("data-cutaway-visible", "true");
  await page.getByRole("button", { name: "Fechar arquitetura AIOS" }).click();
  await expect(page.locator(".system-circuit")).not.toHaveAttribute("data-cutaway-visible", "true");

  await page.getByLabel("Seu nome").fill("Visitante de teste");
  await page.getByLabel("Seu e-mail").fill("visitante@example.com");
  await page.getByLabel("Seu projeto").fill("Integrar uma plataforma web ao ERP da operação.");
  await page.locator("form").getByRole("button", { name: "Começar um projeto" }).click();
  await expect(page.getByRole("link", { name: "Abrir e-mail" })).toHaveAttribute("href", /^mailto:contato@redmoon\.com\.br\?/);
  await expect(page.locator("form").getByRole("status")).toHaveText(/Mensagem pronta/);
});

test("a roda percorre etapas intermediárias na abertura", async ({ page, browserName }) => {
  test.skip(browserName !== "chromium", "Valida o caminho da roda em um navegador desktop.");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/", { waitUntil: "domcontentloaded" });
  await expect(page.locator("html")).toHaveClass(/\blenis\b/);
  await expect(page.locator(".moon canvas")).toHaveAttribute("data-frame", "0");

  const samples = page.evaluate(() => new Promise<{ positions: number; frames: number }>((resolve) => {
    const positions = new Set<number>();
    const frames = new Set<string>();
    const canvas = document.querySelector<HTMLCanvasElement>(".moon canvas")!;
    const startedAt = performance.now();
    function sample() {
      positions.add(window.scrollY);
      frames.add(canvas.dataset.frame ?? "");
      if (performance.now() - startedAt < 850) requestAnimationFrame(sample);
      else resolve({ positions: positions.size, frames: frames.size });
    }
    requestAnimationFrame(sample);
  }));
  await page.mouse.wheel(0, 420);
  const motion = await samples;
  expect(motion.positions).toBeGreaterThan(8);
  expect(motion.frames).toBeGreaterThan(6);
});

test("Manifesto muda o enquadramento, revela a frase e libera a rolagem", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/#manifesto", { waitUntil: "domcontentloaded" });
  const spacer = page.locator(".pin-spacer-redmoon-manifesto");
  const camera = page.locator("[data-manifesto-camera]");
  const payoff = page.locator("[data-manifesto-payoff]");
  await expect(spacer).toBeAttached();
  const scroll = await spacer.evaluate((element) => {
    const header = document.querySelector(".site-header")!.getBoundingClientRect().height;
    const scene = element.firstElementChild!.getBoundingClientRect();
    const bounds = element.getBoundingClientRect();
    return { start: window.scrollY + bounds.top - header, distance: bounds.height - scene.height, header };
  });
  await page.evaluate((top) => window.scrollTo(0, top), scroll.start + scroll.distance * 0.12);
  await expect.poll(() => currentFrame(page, "[data-manifesto-camera] canvas")).toBeGreaterThan(0);
  const initial = await camera.evaluate((element) => getComputedStyle(element).transform);
  await expect(payoff).toBeHidden();

  await page.evaluate((top) => window.scrollTo(0, top), scroll.start + scroll.distance * 0.7);
  await expect(payoff).toBeVisible();
  await expect.poll(() => camera.evaluate((element) => getComputedStyle(element).transform)).not.toBe(initial);
  await expect.poll(() => currentFrame(page, "[data-manifesto-camera] canvas")).toBeGreaterThan(70);
  expect(Math.abs(await spacer.locator(":scope > div").evaluate((element) =>
    element.getBoundingClientRect().top) - scroll.header)).toBeLessThan(4);

  await page.evaluate((top) => window.scrollTo(0, top), scroll.start + scroll.distance + 200);
  await expect.poll(() => spacer.locator(":scope > div").evaluate((element) =>
    element.getBoundingClientRect().top)).toBeLessThan(0);
});

test("navegação institucional e fluxo com scroll reverso", async ({ page, request }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/estudio");
  await expect(page.getByRole("heading", { level: 1, name: /Engenharia com/ })).toBeVisible();
  await page.getByRole("navigation").getByRole("link", { name: "Soluções" }).click();
  await expect(page).toHaveURL(/\/solucoes$/);
  const solution = page.locator("details").filter({ hasText: "Automação e integração" });
  await solution.locator("summary").click();
  await expect(solution).toHaveAttribute("open", "");

  await page.getByRole("navigation").getByRole("link", { name: "Tecnologia" }).click();
  await expect(page).toHaveURL(/\/tecnologia$/);
  const circuit = page.locator(".system-circuit");
  const spacer = page.locator(".pin-spacer-redmoon-flow");
  await expect(spacer).toBeAttached();
  const top = await spacer.evaluate((element) => window.scrollY + element.getBoundingClientRect().top);
  await page.evaluate((y) => window.scrollTo(0, y), top + 250);
  await expect(circuit).toHaveAttribute("data-cutaway-visible", "true");
  await expect(circuit.locator("[data-circuit-cutaway]")).toContainText("Obsidian");
  await page.evaluate((y) => window.scrollTo(0, y), top + 505);
  await expect.poll(async () => Number(await circuit.getAttribute("data-phase"))).toBeGreaterThanOrEqual(4);
  await expect.poll(() => circuit.locator(".circuit-camera").evaluate(
    (element) => getComputedStyle(element).transform,
  )).not.toBe("none");
  await page.evaluate((y) => window.scrollTo(0, y), top + 620);
  await expect(circuit).toHaveAttribute("data-phase", "6");
  expect(await page.locator(".system-explorer").evaluate((element) => element.getBoundingClientRect().top)).toBeLessThan(110);
  await page.evaluate((y) => window.scrollTo(0, y), top + 800);
  await expect.poll(() => page.locator(".system-explorer").evaluate((element) =>
    element.getBoundingClientRect().top)).toBeLessThan(0);
  await page.evaluate((y) => window.scrollTo(0, y), top - 250);
  await expect.poll(async () => Number(await circuit.getAttribute("data-phase"))).toBeLessThan(2);

  await page.getByRole("navigation").getByRole("link", { name: "Projetos" }).click();
  await expect(page).toHaveURL(/\/projetos$/);
  await expect(page.getByRole("link", { name: "Ver Penumbra" })).toBeVisible();
  await page.locator(".reel-screen").scrollIntoViewIfNeeded();
  await expect.poll(() => page.locator(".reel-media video").evaluate((video: HTMLVideoElement) => video.currentTime)).toBeGreaterThan(0.15);
  await page.getByRole("button", { name: "Pausar" }).click();
  await expect(page.getByRole("button", { name: "Reproduzir" })).toBeVisible();
  await page.getByRole("button", { name: "Órbita" }).click();
  await expect(page.locator(".reel-media video")).toHaveAttribute("src", "/media/penumbra.mp4");
  const reelPosition = page.getByRole("slider", { name: "Posição do vídeo" });
  await expect(reelPosition).toBeEnabled();
  const slider = (await reelPosition.boundingBox())!;
  await reelPosition.click({ position: { x: slider.width * 0.7, y: slider.height * 0.5 } });
  await expect.poll(() => page.locator(".reel-media video").evaluate((video: HTMLVideoElement) => ({
    paused: video.paused,
    inTargetRange: video.currentTime / video.duration > 0.6 && video.currentTime / video.duration < 0.8,
  }))).toEqual({ paused: true, inTargetRange: true });
  await page.locator("header").getByRole("link", { name: "Começar um projeto" }).click();
  await expect(page).toHaveURL(/\/contato$/);
  await expect(page.getByLabel("Seu projeto")).toBeVisible();
  expect(await (await request.get("/sitemap.xml")).text()).toContain("https://redmoon.com.br/tecnologia");
});
