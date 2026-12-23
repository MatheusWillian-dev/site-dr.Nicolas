// Fundação visual (fase 3): paleta, fontes do próprio site, favicon e pares de cor proibidos.
import { expect, test } from "@playwright/test";
import { cores } from "../../src/styles/cores";
import { acharParesProibidos, hexParaRgb, type ParProibido } from "./pares-proibidos";

const PARES_PROIBIDOS: ParProibido[] = [
	{ nome: "champanhe sobre marfim", usada: hexParaRgb(cores.destaque), fundo: hexParaRgb(cores.base) },
	{
		nome: "bronze sobre azul-petróleo",
		usada: hexParaRgb(cores.destaqueEscuro),
		fundo: hexParaRgb(cores.secundaria),
	},
];

test.describe("fundação visual", () => {
	test("o detector acha os pares proibidos e aceita os permitidos", async ({ page }) => {
		await page.setContent(`
			<body style="background: ${cores.base}">
				<p style="color: ${cores.destaque}">champanhe sobre marfim</p>
				<p style="color: ${cores.destaqueEscuro}">bronze sobre marfim: permitido</p>
				<div style="background: ${cores.secundaria}">
					<p style="color: ${cores.destaque}">champanhe sobre azul-petróleo: permitido</p>
					<span style="display: inline-block; background: ${cores.destaqueEscuro}; color: ${cores.branco}">botão bronze</span>
				</div>
			</body>`);
		const violacoes = await page.evaluate(acharParesProibidos, PARES_PROIBIDOS);
		expect(violacoes).toHaveLength(2);
		expect(violacoes.join(" | ")).toContain("champanhe sobre marfim (texto)");
		expect(violacoes.join(" | ")).toContain("bronze sobre azul-petróleo (fundo)");
	});

	for (const caminho of ["/", "/privacidade/", "/nao-existe/"]) {
		test(`a página ${caminho} não usa nenhum par de cor proibido`, async ({ page }) => {
			await page.goto(caminho);
			expect(await page.evaluate(acharParesProibidos, PARES_PROIBIDOS)).toEqual([]);
		});
	}

	test("cartões e dúvidas abertos também não usam par proibido", async ({ page }) => {
		await page.goto("/");
		await page.locator("#tratamentos summary").first().click();
		await page.locator("#duvidas summary").last().click();
		expect(await page.evaluate(acharParesProibidos, PARES_PROIBIDOS)).toEqual([]);
	});

	test("o menu em folha e a barra fixa também não usam par proibido", async ({ page }, testInfo) => {
		test.skip(
			testInfo.project.name === "desktop-1280",
			"menu em folha e barra fixa são do celular e do tablet",
		);
		await page.goto("/");
		await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
		await expect(page.locator("[data-barra-contato]")).toHaveCSS("visibility", "visible");
		expect(await page.evaluate(acharParesProibidos, PARES_PROIBIDOS)).toEqual([]);

		await page.getByRole("button", { name: "Abrir menu" }).click();
		await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
		expect(await page.evaluate(acharParesProibidos, PARES_PROIBIDOS)).toEqual([]);
	});

	test("usa a paleta, o favicon e a cor do navegador do design system", async ({ page, request }) => {
		await page.goto("/");
		// O fundo fica no <html>, que pinta a tela inteira.
		await expect(page.locator("html")).toHaveCSS("background-color", hexParaRgb(cores.base));
		await expect(page.locator("body")).toHaveCSS("color", hexParaRgb(cores.texto));
		// Título do hero em marfim sobre azul-petróleo; títulos das seções claras em azul-petróleo.
		await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("color", hexParaRgb(cores.base));
		await expect(page.locator("#topo").locator("..")).toHaveCSS(
			"background-color",
			hexParaRgb(cores.secundaria),
		);
		await expect(page.locator("main h2").first()).toHaveCSS("color", hexParaRgb(cores.secundaria));
		await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", cores.secundaria);

		const href = await page.locator('link[rel="icon"]').getAttribute("href");
		expect(href).toBeTruthy();
		const favicon = await request.get(href ?? "");
		expect(favicon.ok()).toBe(true);
		const svg = await favicon.text();
		expect(svg).toContain("<svg");
		expect(svg).toContain(cores.secundaria);
	});

	test("Fraunces 500 nos títulos e Inter no texto, servidas pelo próprio site", async ({
		page,
		baseURL,
	}, testInfo) => {
		const pedidos: string[] = [];
		page.on("request", (pedido) => pedidos.push(pedido.url()));
		await page.goto("/");
		await page.evaluate(() => document.fonts.ready);

		const titulo = page.getByRole("heading", { level: 1 });
		await expect(titulo).toHaveCSS("font-family", /Fraunces/);
		await expect(titulo).toHaveCSS("font-weight", "500");
		await expect(page.locator("body")).toHaveCSS("font-family", /Inter/);

		const carregadas = await page.evaluate(() =>
			Array.from(document.fonts)
				.filter((fonte) => fonte.status === "loaded")
				.map((fonte) => `${fonte.family.replace(/["']/g, "")} ${fonte.weight}`),
		);
		expect(carregadas.some((fonte) => fonte.startsWith("Fraunces"))).toBe(true);
		expect(carregadas.some((fonte) => fonte.startsWith("Inter"))).toBe(true);

		// Nenhum pedido a outro domínio: as fontes não vêm do Google nem de CDN.
		expect(pedidos.filter((url) => !url.startsWith(baseURL ?? "") && !url.startsWith("data:"))).toEqual([]);

		// Print para revisão humana em 360, 768 e 1280 px; fica em test-results/, fora do git.
		const print = testInfo.outputPath(`pagina-${testInfo.project.name}.png`);
		await page.screenshot({ path: print, fullPage: true });
		await testInfo.attach(`pagina-${testInfo.project.name}.png`, { path: print, contentType: "image/png" });
	});
});
