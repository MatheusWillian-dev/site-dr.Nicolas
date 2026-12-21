// Varre todo HTML de dist/. Rode depois de `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { indexavel, profissional } from "../../src/data/profissional";
import { verificarHtml } from "./regras";

const DIST = join(process.cwd(), "dist");

function arquivosHtml(pasta: string): string[] {
	return readdirSync(pasta).flatMap((nome) => {
		const caminho = join(pasta, nome);
		if (statSync(caminho).isDirectory()) return arquivosHtml(caminho);
		return nome.endsWith(".html") ? [caminho] : [];
	});
}

describe("conformidade CFO/CRO do HTML gerado", () => {
	it("dist/ existe e tem páginas", () => {
		expect(existsSync(DIST), "rode `npm run build` antes").toBe(true);
		expect(arquivosHtml(DIST).length).toBeGreaterThan(0);
	});

	const arquivos = existsSync(DIST) ? arquivosHtml(DIST) : [];
	it.each(arquivos.map((arquivo) => [relative(DIST, arquivo), arquivo]))("%s", (_nome, arquivo) => {
		const violacoes = verificarHtml(readFileSync(arquivo, "utf8"), {
			nomeCompleto: profissional.nomeCompleto,
			exigeNoindex: !indexavel,
		});
		expect(violacoes).toEqual([]);
	});
});
