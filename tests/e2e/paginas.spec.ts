// Páginas além da inicial (fase 5): política de privacidade e 404. Todas com noindex, identificação no rodapé,
// sem erro de acessibilidade e sem pedido a outro domínio.
import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { naoEncontrada } from "../../src/content/nao-encontrada";
import { privacidade } from "../../src/content/privacidade";
import { profissional } from "../../src/data/profissional";

const PAGINAS = [
	{ nome: "política de privacidade", caminho: "/privacidade/", titulo: privacidade.titulo },
	{ nome: "404", caminho: "/nao-existe/", titulo: naoEncontrada.titulo },
];

for (const pagina of PAGINAS) {
	test.describe(pagina.nome, () => {
		test("tem noindex, o título e a identificação no rodapé", async ({ page }) => {
			await page.goto(pagina.caminho);
			await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
			await expect(page.getByRole("heading", { level: 1 })).toHaveText(pagina.titulo);
			await expect(page.locator("main h1")).toHaveCount(1);
			const rodape = page.locator("footer");
			await expect(rodape).toContainText(profissional.nomeCompleto);
			await expect(rodape).toContainText(profissional.cro);
			await expect(rodape).toContainText(profissional.profissao);
		});

		test("não tem erros de acessibilidade e não pede nada a outro domínio", async ({ page, baseURL }) => {
			const pedidos: string[] = [];
			page.on("request", (pedido) => pedidos.push(pedido.url()));
			await page.goto(pagina.caminho);
			await page.waitForLoadState("networkidle");
			const resultado = await new AxeBuilder({ page })
				.withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
				.analyze();
			expect(resultado.violations).toEqual([]);
			expect(pedidos.filter((url) => !url.startsWith(baseURL ?? "") && !url.startsWith("data:"))).toEqual([]);
		});

		test("os links do topo levam às seções da página inicial", async ({ page }, testInfo) => {
			await page.goto(pagina.caminho);
			const links =
				testInfo.project.name === "desktop-1280"
					? page.locator("header > nav a")
					: page.locator("#menu nav a");
			for (const href of await links.evaluateAll((lista) => lista.map((a) => a.getAttribute("href")))) {
				expect(href).toMatch(/^\/#[a-z]+$/);
			}
		});
	});
}

test.describe("rodapé", () => {
	test("leva à política de privacidade e à parte dos direitos", async ({ page }) => {
		await page.goto("/");
		await page.locator("footer").getByRole("link", { name: "Política de privacidade" }).click();
		await expect(page).toHaveURL(/\/privacidade\/$/);
		await page.locator("footer").getByRole("link", { name: "Seus direitos sobre seus dados" }).click();
		await expect(page).toHaveURL(/\/privacidade\/#direitos$/);
		await expect(page.locator("#direitos h2")).toBeInViewport();
	});
});

test.describe("404", () => {
	test("responde com status 404 e um caminho de volta", async ({ page }) => {
		const resposta = await page.goto("/nao-existe/");
		expect(resposta?.status()).toBe(404);
		await expect(page.getByRole("link", { name: naoEncontrada.voltar })).toHaveAttribute("href", "/");
	});

	test("numa página curta, o rodapé encosta no pé da tela", async ({ page }) => {
		await page.goto("/nao-existe/");
		const sobra = await page
			.locator("footer")
			.evaluate((rodape) => window.innerHeight - rodape.getBoundingClientRect().bottom);
		expect(sobra).toBeLessThanOrEqual(1);
	});
});
