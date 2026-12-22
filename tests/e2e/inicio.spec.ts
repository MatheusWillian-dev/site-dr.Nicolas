import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { hero } from "../../src/content/inicio";
import { profissional } from "../../src/data/profissional";

test.describe("página inicial", () => {
	test("abre em português, com noindex e a identificação do profissional", async ({ page }) => {
		await page.goto("/");
		await expect(page.locator("html")).toHaveAttribute("lang", "pt-BR");
		await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
		await expect(page.locator("header")).toContainText(profissional.nome);
		await expect(page.getByRole("heading", { level: 1 })).toHaveText(hero.titulo);
		await expect(page.locator("#topo")).toContainText(profissional.cro);
		await expect(page.locator("footer")).toContainText(profissional.nomeCompleto);
		await expect(page.locator("footer")).toContainText(profissional.cro);
		await expect(page.locator("footer")).toContainText(profissional.profissao);
	});

	test("não tem erros de acessibilidade (axe, WCAG 2.2 AA)", async ({ page }) => {
		await page.goto("/");
		// Espera a abertura do hero terminar: no meio da animação o texto ainda está transparente.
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
