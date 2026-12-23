// Segurança e privacidade (fase 6): CSP, cabeçalhos da publicação, cookies e pedidos a terceiros, com a página em uso.
import { expect, type Page, test } from "@playwright/test";
import { cabecalhosDe, lerCabecalhosDoSite } from "../cabecalhos";

const PAGINAS = ["/", "/privacidade/", "/nao-existe/"];

/** O que o navegador anota no console sem ser falha do site. */
const AVISOS_ESPERADOS = [
	// A página 404 responde 404 de propósito.
	/status of 404/,
	// O Safari lembra que, sem Cross-Origin-Embedder-Policy, não há SharedArrayBuffer. O site não usa isso: o
	// Cross-Origin-Opener-Policy está lá só para outra página não alcançar esta.
	/not cross-origin isolated/,
];

/** A prévia não lê public/_headers: aqui cada resposta sai com os cabeçalhos que a Cloudflare vai mandar. */
async function servirComoNaPublicacao(page: Page): Promise<void> {
	const regras = lerCabecalhosDoSite();
	await page.route("**/*", async (rota) => {
		const resposta = await rota.fetch();
		const { pathname } = new URL(rota.request().url());
		await rota.fulfill({
			response: resposta,
			headers: { ...resposta.headers(), ...cabecalhosDe(regras, pathname) },
		});
	});
}

/** Passa pela página como um visitante: abre e fecha o menu, abre os cartões e as dúvidas e rola até o fim. */
async function usar(page: Page): Promise<void> {
	const abrirMenu = page.getByRole("button", { name: "Abrir menu" });
	if (await abrirMenu.isVisible()) {
		await abrirMenu.click();
		await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Fechar" }).click();
	}
	for (const botao of await page.locator("summary").all()) await botao.click();
	await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
	await page.waitForLoadState("networkidle");
}

for (const caminho of PAGINAS) {
	test.describe(`segurança em ${caminho}`, () => {
		test("a CSP não aceita nada embutido sem hash", async ({ page }) => {
			await page.goto(caminho);
			const politica = await page
				.locator('head meta[http-equiv="content-security-policy" i]')
				.getAttribute("content");
			for (const diretiva of [
				"default-src 'self'",
				"base-uri 'none'",
				"object-src 'none'",
				"form-action 'none'",
			]) {
				expect(politica).toContain(diretiva);
			}
			expect(politica).toMatch(/script-src [^;]*'sha256-/);
			expect(politica).toMatch(/style-src [^;]*'sha256-/);
			expect(politica).not.toContain("unsafe-");

			// Num <meta>, a política só vale para o que vem depois dela.
			const scriptsAntes = await page.evaluate(() => {
				const meta = document.querySelector('meta[http-equiv="content-security-policy" i]');
				return [...document.scripts].filter(
					(script) => meta && meta.compareDocumentPosition(script) & Node.DOCUMENT_POSITION_PRECEDING,
				).length;
			});
			expect(scriptsAntes).toBe(0);

			// Prova de que ela vale: um script embutido que não é do site não roda.
			const rodou = await page.evaluate(() => {
				const script = document.createElement("script");
				script.textContent = "document.documentElement.dataset.invadido = ''";
				document.body.append(script);
				return "invadido" in document.documentElement.dataset;
			});
			expect(rodou).toBe(false);
		});

		test("com os cabeçalhos da publicação, usar a página não gera erro, cookie nem pedido a terceiro", async ({
			page,
			context,
			baseURL,
		}) => {
			const avisos: string[] = [];
			const pedidos: string[] = [];
			page.on("pageerror", (erro) => avisos.push(erro.message));
			page.on("console", (mensagem) => {
				const texto = mensagem.text();
				if (!["error", "warning"].includes(mensagem.type())) return;
				if (!AVISOS_ESPERADOS.some((esperado) => esperado.test(texto))) avisos.push(texto);
			});
			page.on("request", (pedido) => pedidos.push(pedido.url()));
			await servirComoNaPublicacao(page);
			const resposta = await page.goto(caminho);
			expect(resposta?.headers()["x-frame-options"]).toBe("DENY");
			await usar(page);

			expect(avisos).toEqual([]);
			expect(pedidos.filter((url) => !url.startsWith(`${baseURL}/`))).toEqual([]);
			expect(await context.cookies()).toEqual([]);
			expect(await page.evaluate(() => localStorage.length + sessionStorage.length)).toBe(0);
		});
	});
}
