// Seções e conteúdo (fase 5): ordem do design, carrossel de tratamentos, cartões que abrem no lugar,
// dúvidas em acordeão e contato só pelo WhatsApp.
import AxeBuilder from "@axe-core/playwright";
import { expect, type Page, type TestInfo, test } from "@playwright/test";
import { consulta, contato, duvidas } from "../../src/content/inicio";
import { tratamentos } from "../../src/content/tratamentos";
import { instagram, linkWhatsApp } from "../../src/data/contato";

/** Os projetos de celular: Chromium a 360 px e, no CI, o iPhone com WebKit. */
const ehCelular = (testInfo: TestInfo) => testInfo.project.name.startsWith("celular");

test.describe("seções da página inicial", () => {
	test("seguem a ordem do design, cada uma com título, e sem aviso de conteúdo em preparação", async ({
		page,
	}) => {
		await page.goto("/");
		const ids = await page.locator("main section[id]").evaluateAll((secoes) => secoes.map((s) => s.id));
		expect(ids).toEqual(["topo", "sobre", "tratamentos", "consulta", "duvidas", "contato"]);
		// O título da página fica dentro do conteúdo principal, para quem pula direto a ele no leitor de tela.
		await expect(page.locator("main #topo h1")).toHaveCount(1);
		for (const id of ids.slice(1)) {
			await expect(page.locator(`#${id} h2`)).toHaveCount(1);
		}
		await expect(page.locator("body")).not.toContainText("em preparação");
	});

	test("a página não rola para o lado (reflow)", async ({ page }) => {
		await page.goto("/");
		const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(sobra).toBeLessThanOrEqual(0);
	});

	test("nem a 320 px com o texto espaçado (WCAG 1.4.10 e 1.4.12)", async ({ page }, testInfo) => {
		test.skip(!ehCelular(testInfo), "o teste define a própria largura: basta rodar uma vez");
		await page.setViewportSize({ width: 320, height: 700 });
		await page.goto("/");
		// A CSP barra um <style> novo. Uma folha criada pelo navegador, como a de quem ajusta o texto, ela aceita.
		await page.evaluate(() => {
			const folha = new CSSStyleSheet();
			folha.replaceSync(`
				* { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
				p { margin-bottom: 2em !important; }`);
			document.adoptedStyleSheets.push(folha);
		});
		await expect(page.locator("main p").first()).toHaveCSS("letter-spacing", /^[1-9]/);
		const sobra = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
		expect(sobra).toBeLessThanOrEqual(0);
	});
});

test.describe("tratamentos", () => {
	/** Posição de cada cartão e largura útil da lista, para conferir as linhas da grade. */
	function medirCartoes(page: Page) {
		return page.locator("#tratamentos .carrossel").evaluate((lista) => {
			const estilo = getComputedStyle(lista);
			const recuo = Number.parseFloat(estilo.paddingLeft) + Number.parseFloat(estilo.paddingRight);
			return {
				largura: lista.clientWidth - recuo,
				cartoes: [...lista.children].map((cartao) => {
					const { left, right, top } = cartao.getBoundingClientRect();
					return { esquerda: left, direita: right, topo: Math.round(top) };
				}),
			};
		});
	}

	test("cartões em carrossel com encaixe no celular e em grade a partir de 768 px", async ({
		page,
	}, testInfo) => {
		await page.goto("/");
		const carrossel = page.locator("#tratamentos .carrossel");
		await expect(carrossel.getByRole("heading", { level: 3 })).toHaveText(
			tratamentos.cartoes.map((cartao) => cartao.titulo),
		);
		const { rola, encaixe } = await carrossel.evaluate((elemento) => ({
			rola: elemento.scrollWidth > elemento.clientWidth,
			encaixe: getComputedStyle(elemento).scrollSnapType,
		}));
		const { cartoes } = await medirCartoes(page);
		const naPrimeiraLinha = cartoes.filter((cartao) => cartao.topo === cartoes[0]?.topo).length;
		if (ehCelular(testInfo)) {
			expect(rola).toBe(true);
			expect(encaixe).toContain("x");
			expect(naPrimeiraLinha).toBe(tratamentos.cartoes.length);
		} else {
			expect(rola).toBe(false);
			expect(naPrimeiraLinha).toBe(testInfo.project.name === "tablet-768" ? 2 : 4);
		}
	});

	for (const [indice, cartao] of tratamentos.cartoes.entries()) {
		test(`aberto, o cartão "${cartao.titulo}" ocupa a linha inteira, sem buraco nas outras`, async ({
			page,
		}, testInfo) => {
			await page.goto("/");
			await page.locator("#tratamentos summary").nth(indice).click();
			const { largura, cartoes } = await medirCartoes(page);
			const aberto = cartoes[indice];
			if (!aberto) throw new Error("cartão não encontrado");
			expect(aberto.direita - aberto.esquerda).toBeCloseTo(largura, 0);
			if (ehCelular(testInfo)) return;

			// Cada linha vai de uma ponta à outra da lista, e a ordem na tela é a ordem de leitura.
			for (const topo of new Set(cartoes.map((item) => item.topo))) {
				const linha = cartoes.filter((item) => item.topo === topo);
				const esquerda = Math.min(...linha.map((item) => item.esquerda));
				const direita = Math.max(...linha.map((item) => item.direita));
				expect(direita - esquerda).toBeCloseTo(largura, 0);
			}
			const naOrdemDaTela = [...cartoes].sort((a, b) => a.topo - b.topo || a.esquerda - b.esquerda);
			expect(cartoes).toEqual(naOrdemDaTela);
		});
	}

	test("abrir ou fechar um cartão mantém o botão na mesma altura da tela", async ({ page }) => {
		await page.goto("/");
		const botoes = page.locator("#tratamentos summary");
		for (const botao of await botoes.all()) {
			const topo = () => botao.evaluate((elemento) => elemento.getBoundingClientRect().top);
			// Perto do pé da tela, o pior caso: na grade, o cartão que abre muda de linha e levaria o botão junto.
			await botao.evaluate((elemento) =>
				scrollBy(0, elemento.getBoundingClientRect().bottom - innerHeight + 120),
			);
			const antes = await topo();
			for (const _acao of ["abrir", "fechar"]) {
				await botao.evaluate((elemento: HTMLElement) => elemento.click());
				// Em tela densa, a rolagem arredonda para o ponto físico mais próximo: até 1 px não se nota.
				await expect.poll(async () => Math.abs((await topo()) - antes)).toBeLessThanOrEqual(1);
			}
		}
	});

	test("o cartão abre no lugar, sem sair da página, também pelo teclado", async ({ page }) => {
		await page.goto("/");
		const cartao = page.locator("#tratamentos article").first();
		const resumo = cartao.locator("summary");
		await expect(resumo).toContainText(tratamentos.abrir);
		await expect(cartao.getByText(tratamentos.rotulos.indicacao)).toBeHidden();

		await resumo.click();
		await expect(cartao.locator("details")).toHaveAttribute("open", "");
		await expect(cartao.getByText(tratamentos.rotulos.indicacao)).toBeVisible();
		await expect(page).toHaveURL(/\/$/);

		await resumo.focus();
		await page.keyboard.press("Enter");
		await expect(cartao.locator("details")).not.toHaveAttribute("open", "");
	});

	test("no carrossel, o cartão que recebe o foco pelo teclado aparece inteiro (WCAG 2.4.7)", async ({
		page,
	}, testInfo) => {
		test.skip(!ehCelular(testInfo), "só o celular tem carrossel");
		// Sem a rolagem suave, cada tecla já encontra o carrossel parado.
		await page.emulateMedia({ reducedMotion: "reduce" });
		await page.goto("/");
		await page.locator('[data-botoes-hero] a[href="#tratamentos"]').focus();
		for (const cartao of await page.locator("#tratamentos article").all()) {
			await page.keyboard.press("Tab");
			await expect(cartao.locator("summary")).toBeFocused();
			await expect(cartao).toBeInViewport({ ratio: 1 });
		}
	});

	test("no carrossel, abrir um cartão que aparece só em parte o traz inteiro para a tela", async ({
		page,
	}, testInfo) => {
		test.skip(!ehCelular(testInfo), "só o celular tem carrossel");
		await page.goto("/");
		const larguraDaTela = await page.evaluate(() => window.innerWidth);
		const cartao = page.locator("#tratamentos article").nth(1);
		const resumo = cartao.locator("summary");
		await page.locator("#tratamentos article").first().scrollIntoViewIfNeeded();
		const caixa = await resumo.boundingBox();
		if (!caixa) throw new Error("o segundo cartão não está na página");
		// Toca só no pedaço que aparece na beira da tela.
		await page.mouse.click(caixa.x + 10, caixa.y + caixa.height / 2);
		await expect(cartao.locator("details")).toHaveAttribute("open", "");
		await expect
			.poll(async () => {
				const depois = await cartao.boundingBox();
				return depois !== null && depois.x >= 0 && depois.x + depois.width <= larguraDaTela;
			})
			.toBe(true);
	});

	test("todo cartão abre e mostra os riscos (decisão 24; docs/COMPLIANCE.md §2)", async ({ page }) => {
		await page.goto("/");
		const cartoes = page.locator("#tratamentos article");
		await expect(cartoes).toHaveCount(tratamentos.cartoes.length);
		for (const [indice, { detalhe }] of tratamentos.cartoes.entries()) {
			const cartao = cartoes.nth(indice);
			await cartao.locator("summary").click({ timeout: 2000 });
			await expect(cartao.getByRole("heading", { name: tratamentos.rotulos.cuidados })).toBeVisible();
			for (const cuidado of detalhe.cuidados) await expect(cartao.getByText(cuidado)).toBeVisible();
		}
	});

	test("com um cartão aberto, não há erro de acessibilidade", async ({ page }) => {
		await page.goto("/");
		await page.locator("#tratamentos summary").first().click();
		await page.locator("#duvidas summary").first().click();
		await page.evaluate(() =>
			Promise.all(
				document
					.getAnimations()
					.filter((animacao) => animacao.timeline instanceof DocumentTimeline)
					.map((animacao) => animacao.finished),
			),
		);
		const resultado = await new AxeBuilder({ page })
			.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
			.analyze();
		expect(resultado.violations).toEqual([]);
	});
});

test.describe("primeira consulta", () => {
	test("o leitor de tela recebe os passos como lista, cada um com o seu número", async ({ page }) => {
		await page.goto("/");
		const lista = page.locator("#consulta ol");
		// O Safari tira o papel de lista de quem não mostra marcador; o `role` devolve.
		await expect(lista).toHaveAttribute("role", "list");
		const passos = lista.getByRole("listitem");
		await expect(passos).toHaveCount(consulta.passos.length);
		for (const [indice, passo] of consulta.passos.entries()) {
			const arvore = await passos.nth(indice).ariaSnapshot();
			expect(arvore).toContain(`"${indice + 1}"`);
			expect(arvore).toContain(passo.titulo);
		}
	});
});

test.describe("dúvidas", () => {
	test("abrir uma pergunta fecha a outra", async ({ page }) => {
		await page.goto("/");
		const perguntas = page.locator("#duvidas details");
		await expect(perguntas).toHaveCount(duvidas.perguntas.length);
		await perguntas.nth(0).locator("summary").click();
		await expect(perguntas.nth(0)).toHaveAttribute("open", "");
		await perguntas.nth(1).locator("summary").click();
		await expect(perguntas.nth(1)).toHaveAttribute("open", "");
		await expect(perguntas.nth(0)).not.toHaveAttribute("open", "");
	});

	test("a resposta sobre dados leva à política de privacidade", async ({ page }) => {
		await page.goto("/");
		const ultima = page.locator("#duvidas details").last();
		await ultima.locator("summary").click();
		const link = ultima.getByRole("link", { name: "Política de privacidade" });
		await expect(link).toHaveAttribute("href", "/privacidade/");
		// No meio do texto, o link não pode se distinguir só pela cor (WCAG 1.4.1).
		await expect(link).toHaveCSS("text-decoration-line", "underline");
	});
});

test.describe("contato", () => {
	test("só o WhatsApp, os horários e o Instagram como link externo", async ({ page }) => {
		await page.goto("/");
		const secao = page.locator("#contato");
		await expect(secao.getByRole("link", { name: contato.botao })).toHaveAttribute("href", linkWhatsApp());
		await expect(secao.locator('a[href^="tel:"], a[href^="mailto:"]')).toHaveCount(0);
		for (const linha of contato.horarios) {
			await expect(secao).toContainText(linha.dia);
		}
		const linkInstagram = secao.getByRole("link", { name: contato.instagram });
		await expect(linkInstagram).toHaveAttribute("href", instagram.url);
		await expect(linkInstagram).toHaveAttribute("rel", /noopener/);
		await expect(linkInstagram).toHaveAttribute("rel", /noreferrer/);
	});
});

test.describe("sem JavaScript", () => {
	test.use({ javaScriptEnabled: false });

	test("cartões e dúvidas abrem pelo próprio HTML", async ({ page }) => {
		await page.goto("/");
		const cartao = page.locator("#tratamentos details").first();
		await cartao.locator("summary").click();
		await expect(cartao).toHaveAttribute("open", "");
		const pergunta = page.locator("#duvidas details").first();
		await pergunta.locator("summary").click();
		await expect(pergunta).toHaveAttribute("open", "");
	});
});
