// Varre o HTML e os arquivos de texto de dist/. Rode depois de `npm run build`. O build de publicação, com endereço,
// é conferido em publicacao.test.ts.
import { existsSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { indexavel } from "../../src/data/profissional";
import { paginasDe, textosDe, violacoesDaPasta } from "./varrer";

const DIST = join(process.cwd(), "dist");

describe("conformidade CFO/CRO do site em dist/", () => {
	it("dist/ existe e tem páginas", () => {
		expect(existsSync(DIST), "rode `npm run build` antes").toBe(true);
		expect(paginasDe(DIST).length).toBeGreaterThan(0);
	});

	it("nenhuma página nem arquivo de texto fere as regras", () => {
		expect(violacoesDaPasta(DIST, { exigeNoindex: !indexavel })).toEqual([]);
	});

	it("sem SITE_URL, o site não finge ter endereço", () => {
		for (const { nome, conteudo } of paginasDe(DIST)) {
			expect(conteudo, nome).not.toMatch(/rel="canonical"|property="og:|application\/ld\+json/);
		}
		const textos = textosDe(DIST).map(({ nome }) => nome);
		expect(textos).not.toContain("sitemap.xml");
		expect(textos).not.toContain("llms.txt");
	});

	it("o robots.txt não bloqueia nada: bloqueado, o robô não leria o noindex", () => {
		const robots = textosDe(DIST).find(({ nome }) => nome === "robots.txt");
		expect(robots?.conteudo).toBe("User-agent: *\nAllow: /\n");
	});
});
