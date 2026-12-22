// Varre o HTML e os arquivos de texto de dist/. Rode depois de `npm run build`.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { indexavel, profissional } from "../../src/data/profissional";
import { verificarHtml, verificarTexto } from "./regras";

/** Única mensagem aceita nos links do WhatsApp, copiada de docs/COMPLIANCE.md §1. */
const MENSAGEM_WHATSAPP = "Olá, vim pelo site e gostaria de informações.";

const DIST = join(process.cwd(), "dist");

/** Arquivos publicados que buscadores e IAs leem como texto: llms.txt, robots.txt, sitemap, manifestos. */
const EXTENSOES_DE_TEXTO = [".txt", ".xml", ".json", ".webmanifest"];

function arquivos(pasta: string, aceita: (nome: string) => boolean): string[] {
	return readdirSync(pasta).flatMap((nome) => {
		const caminho = join(pasta, nome);
		if (statSync(caminho).isDirectory()) return arquivos(caminho, aceita);
		return aceita(nome) ? [caminho] : [];
	});
}

function arquivosHtml(pasta: string): string[] {
	return arquivos(pasta, (nome) => nome.endsWith(".html"));
}

function arquivosDeTexto(pasta: string): string[] {
	return arquivos(pasta, (nome) => EXTENSOES_DE_TEXTO.some((extensao) => nome.endsWith(extensao)));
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
			mensagemWhatsApp: MENSAGEM_WHATSAPP,
		});
		expect(violacoes).toEqual([]);
	});

	it("os arquivos de texto de dist/ não têm termos vetados", () => {
		const textos = existsSync(DIST) ? arquivosDeTexto(DIST) : [];
		const violacoes = textos.flatMap((arquivo) =>
			verificarTexto(readFileSync(arquivo, "utf8")).map((v) => ({ arquivo: relative(DIST, arquivo), ...v })),
		);
		expect(violacoes).toEqual([]);
	});
});
