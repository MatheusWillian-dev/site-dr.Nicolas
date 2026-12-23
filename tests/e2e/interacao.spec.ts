// Interatividade (fase 4): menu em folha, barra fixa de contato, abertura do hero e orçamento de JavaScript.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Locator, type Page, test } from "@playwright/test";
import { barraContato, hero, navegacao } from "../../src/content/inicio";
import { linkWhatsApp } from "../../src/data/contato";

const DESKTOP = "desktop-1280";

/** Espera as animações de tempo (não as ligadas à rolagem) terminarem. */
async function esperarAnimacoes(page: Page): Promise<void> {
	await page.evaluate(() =>
		Promise.all(
			document
				.getAnimations()
				.filter((animacao) => animacao.timeline instanceof DocumentTimeline)
				.map((animacao) => animacao.finished),
		),
	);
}

/** Rola até os botões do hero saírem da tela. */
async function rolarAteDepoisDoHero(page: Page): Promise<void> {
	await page.evaluate(() => {
		const botoes = document.querySelector("[data-botoes-hero]");
		if (botoes) window.scrollTo(0, botoes.getBoundingClientRect().bottom + window.scrollY + 1);
	});
}

test.describe("menu", () => {
	test("no celular e no tablet, abre em folha e fecha com Esc, com o botão e ao tocar num link", async ({
		page,
	}, testInfo) => {
		test.skip(testInfo.project.name === DESKTOP, "a partir de 1024 px o menu fica no topo");
		await page.goto("/");
		const abrir = page.getByRole("button", { name: "Abrir menu" });
		const menu = page.getByRole("dialog", { name: "Menu" });

		await expect(menu).toBeHidden();
		await abrir.click();
		await expect(menu).toBeVisible();
		for (const item of navegacao) {
			await expect(menu.getByRole("link", { name: item.rotulo, exact: true })).toBeVisible();
		}
		await expect(menu.getByRole("link", { name: hero.botaoPrincipal })).toHaveAttribute(
			"href",
			linkWhatsApp(),
		);

		await page.keyboard.press("Escape");
		await expect(menu).toBeHidden();
		await expect(abrir).toBeFocused();

		await abrir.click();
		await menu.getByRole("button", { name: "Fechar" }).click();
		await expect(menu).toBeHidden();

		await abrir.click();
		await menu.getByRole("link", { name: "Dúvidas" }).click();
		await expect(menu).toBeHidden();
		await expect(page).toHaveURL(/#duvidas$/);
	});

	test("com o menu aberto, não há erro de acessibilidade", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === DESKTOP, "o menu em folha é só do celular e do tablet");
		await page.goto("/");
		await page.getByRole("button", { name: "Abrir menu" }).click();
		await esperarAnimacoes(page);
		const resultado = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
			.analyze();
		expect(resultado.violations).toEqual([]);
	});

	test("a partir de 1024 px, os links ficam no topo e o botão de menu some", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== DESKTOP, "só no desktop");
		await page.goto("/");
		const topo = page.getByRole("navigation", { name: "Menu principal" });
		for (const item of navegacao) {
			await expect(
				topo.getByRole("link", { name: item.rotuloCurto ?? item.rotulo, exact: true }),
			).toBeVisible();
		}
		await expect(page.getByRole("button", { name: "Abrir menu" })).toBeHidden();
	});
});

test.describe("menu sem JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("abre e fecha pelos comandos do próprio HTML", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name === DESKTOP, "o menu em folha é só do celular e do tablet");
		await page.goto("/");
		const menu = page.getByRole("dialog", { name: "Menu" });
		await page.getByRole("button", { name: "Abrir menu" }).click();
		await expect(menu).toBeVisible();
		await menu.getByRole("button", { name: "Fechar" }).click();
		await expect(menu).toBeHidden();
	});
});

test.describe("barra fixa de contato", () => {
	test("no celular e no tablet, aparece depois do hero e só então aceita o toque", async ({
		page,
	}, testInfo) => {
		test.skip(testInfo.project.name === DESKTOP, "a barra some a partir de 1024 px");
		await page.goto("/");
		const barra = page.locator("[data-barra-contato]");
		// Escondida, a barra fica com visibility: hidden: fora do toque, do Tab e do leitor de tela.
		await expect(barra).toHaveCSS("visibility", "hidden");
		await expect(barra).toHaveCSS("opacity", "0");
		await expect(barra.getByRole("link")).toBeHidden();

		await rolarAteDepoisDoHero(page);
		await expect(barra).toHaveCSS("visibility", "visible");
		await expect(barra).toHaveCSS("opacity", "1");
		await expect(barra).toContainText(barraContato.texto);
		await expect(barra.getByRole("link", { name: barraContato.botao })).toHaveAttribute(
			"href",
			linkWhatsApp(),
		);

		// Ao chegar no fim, a barra para acima do rodapé em vez de cobri-lo.
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		const rodape = await page.locator("footer").boundingBox();
		const caixa = await barra.boundingBox();
		expect(caixa && rodape && caixa.y + caixa.height <= rodape.y + 1).toBe(true);
	});

	test("não cobre o elemento que recebe o foco perto do pé da tela (WCAG 2.2, 2.4.11)", async ({
		page,
	}, testInfo) => {
		test.skip(testInfo.project.name === DESKTOP, "a barra some a partir de 1024 px");
		await page.goto("/");
		// Deixa uma pergunta das Dúvidas a 40 px do pé da tela, embaixo de onde a barra fica, e dá o foco a ela.
		const pergunta = page.locator("#duvidas summary").first();
		await pergunta.evaluate((elemento) => {
			const caixa = elemento.getBoundingClientRect();
			window.scrollTo(0, caixa.top + window.scrollY - (window.innerHeight - 40));
		});
		const barra = page.locator("[data-barra-contato]");
		await expect(barra).toHaveCSS("visibility", "visible");
		await pergunta.focus();
		const [caixa, caixaBarra] = await Promise.all([pergunta.boundingBox(), barra.boundingBox()]);
		expect(caixa && caixaBarra && caixa.y + caixa.height <= caixaBarra.y).toBe(true);
	});

	test("a partir de 1024 px, a barra some", async ({ page }, testInfo) => {
		test.skip(testInfo.project.name !== DESKTOP, "só no desktop");
		await page.goto("/");
		await expect(page.locator("[data-barra-contato]")).toBeHidden();
	});
});

test.describe("abertura do hero", () => {
	test("selo, título, texto e botões sobem em sequência e terminam antes de 0,9 s (decisão 12)", async ({
		page,
	}) => {
		await page.goto("/");
		const blocos = await page.evaluate(() =>
			Array.from(document.querySelectorAll("#topo [data-subir]")).map((bloco) => {
				const estilo = getComputedStyle(bloco);
				return {
					duracao: Number.parseFloat(estilo.animationDuration),
					atraso: Number.parseFloat(estilo.animationDelay),
				};
			}),
		);
		expect(blocos.map((bloco) => bloco.atraso)).toEqual([0, 0.08, 0.16, 0.16]);
		for (const bloco of blocos) {
			expect(bloco.duracao).toBe(0.7);
			expect(bloco.atraso + bloco.duracao).toBeLessThan(0.9);
		}
	});

	test("o botão do WhatsApp aceita o toque desde o primeiro quadro", async ({ page }) => {
		await page.goto("/");
		const botao = page.locator("#topo").getByRole("link", { name: hero.botaoPrincipal });
		await expect(botao).toHaveAttribute("href", linkWhatsApp());
		// Numa tela baixa, como a do iPhone com as barras do Safari, o botão começa em parte fora dela.
		await botao.evaluate((elemento) => elemento.scrollIntoView({ block: "center", behavior: "instant" }));
		// Congela todas as animações no instante zero, quando o bloco ainda está transparente e 24 px abaixo.
		await page.evaluate(() => {
			// Só as animações de tempo: a da barra fixa segue a rolagem e não tem instante zero.
			for (const animacao of document.getAnimations()) {
				if (!(animacao.timeline instanceof DocumentTimeline)) continue;
				animacao.pause();
				animacao.currentTime = 0;
			}
		});
		// Prova de que está no primeiro quadro: o bloco dos botões ainda está transparente.
		await expect(page.locator("#topo [data-botoes-hero]")).toHaveCSS("opacity", "0");
		const tocado = await botao.evaluate((elemento) => {
			const caixa = elemento.getBoundingClientRect();
			const ponto = document.elementFromPoint(caixa.x + caixa.width / 2, caixa.y + caixa.height / 2);
			return ponto?.closest("a") === elemento;
		});
		expect(tocado).toBe(true);
	});

	test('com "reduzir movimento", nada se mexe e todo o conteúdo aparece', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		const movimento = await page.evaluate(() => {
			const mexem = ["transform", "translate", "scale", "rotate", "strokeDashoffset"];
			return document.getAnimations().flatMap((animacao) => {
				// Animação que roda sozinha, de qualquer tipo, ou ligada à rolagem que mexe a posição.
				if (animacao.timeline instanceof DocumentTimeline)
					return [String(animacao.id || animacao.constructor.name)];
				const quadros = animacao.effect instanceof KeyframeEffect ? animacao.effect.getKeyframes() : [];
				return quadros.some((quadro) => mexem.some((propriedade) => propriedade in quadro))
					? ["rolagem com movimento"]
					: [];
			});
		});
		expect(movimento).toEqual([]);
		for (const bloco of await page.locator("#topo [data-subir]").all()) {
			await expect(bloco).toHaveCSS("opacity", "1");
		}
	});
});

test.describe("rolagem dos links internos", () => {
	/** Toca no link e devolve as posições por onde a página passou até parar na seção. */
	async function posicoesAteParar(page: Page, link: Locator, secao: string): Promise<number[]> {
		// O Playwright rola até o link antes de tocar nele. Feito aqui, isso não entra na contagem.
		await link.scrollIntoViewIfNeeded();
		await page.evaluate(
			() => new Promise((pronto) => requestAnimationFrame(() => requestAnimationFrame(pronto))),
		);
		await page.evaluate(() => {
			const posicoes: number[] = [];
			Object.assign(window, { posicoes });
			addEventListener("scroll", () => posicoes.push(Math.round(scrollY)));
		});
		await link.click();
		await expect
			.poll(() =>
				page
					.locator(secao)
					.evaluate((elemento) => Math.abs(Math.round(elemento.getBoundingClientRect().top))),
			)
			.toBeLessThanOrEqual(1);
		return page.evaluate(() => [...new Set((window as unknown as { posicoes: number[] }).posicoes)]);
	}

	test("a página desliza até a seção, pelo hero e pelo menu", async ({ page }, testInfo) => {
		await page.goto("/");
		const doHero = page.locator("#topo").getByRole("link", { name: hero.botaoSecundario });
		expect((await posicoesAteParar(page, doHero, "#tratamentos")).length).toBeGreaterThan(3);

		await page.goto("/");
		if (testInfo.project.name !== DESKTOP) await page.getByRole("button", { name: "Abrir menu" }).click();
		const doMenu = page.locator('a[href="#consulta"]:visible');
		expect((await posicoesAteParar(page, doMenu, "#consulta")).length).toBeGreaterThan(3);
	});

	test("só o toque no link desliza: o foco do teclado e os cartões rolam direto", async ({ page }) => {
		await page.goto("/");
		const pagina = page.locator("html");
		await expect(pagina).toHaveCSS("scroll-behavior", "auto");
		await page.locator("#topo").getByRole("link", { name: hero.botaoSecundario }).click();
		await expect(pagina).toHaveCSS("scroll-behavior", "auto");
	});

	test('com "reduzir movimento", a página vai direto', async ({ page }) => {
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		const doHero = page.locator("#topo").getByRole("link", { name: hero.botaoSecundario });
		expect((await posicoesAteParar(page, doHero, "#tratamentos")).length).toBe(1);
	});
});

test.describe("links e peso", () => {
	test("todo link do WhatsApp usa a mensagem neutra e não passa a página de origem", async ({ page }) => {
		await page.goto("/");
		const links = page.locator('a[href*="wa.me"]');
		expect(await links.count()).toBeGreaterThan(0);
		for (const link of await links.all()) {
			await expect(link).toHaveAttribute("href", linkWhatsApp());
			await expect(link).toHaveAttribute("rel", /noopener/);
			await expect(link).toHaveAttribute("rel", /noreferrer/);
		}
	});

	test("JavaScript inicial abaixo de 20 KB", async ({ page }) => {
		const tamanhos: Promise<number>[] = [];
		page.on("response", (resposta) => {
			if (resposta.request().resourceType() === "script") {
				tamanhos.push(resposta.body().then((corpo) => corpo.length));
			}
		});
		await page.goto("/");
		await page.waitForLoadState("networkidle");
		const externos = (await Promise.all(tamanhos)).reduce((soma, tamanho) => soma + tamanho, 0);
		// O Astro pode pôr scripts pequenos direto no HTML: eles também contam.
		const embutidos = await page.evaluate(() =>
			Array.from(document.scripts)
				.filter((script) => !script.src)
				.reduce((soma, script) => soma + new TextEncoder().encode(script.text).length, 0),
		);
		expect(externos + embutidos).toBeGreaterThan(0);
		expect(externos + embutidos).toBeLessThan(20 * 1024);
	});
});
