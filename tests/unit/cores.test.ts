// A paleta tem uma fonte só (docs/DESIGN_SYSTEM.md §1): src/styles/cores.ts, espelhada no @theme de global.css.
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";
import { cores } from "../../src/styles/cores";

const SRC = join(process.cwd(), "src");
const ESTILOS = join(SRC, "styles");

function kebab(nome: string): string {
	return nome.replace(/[A-Z]/g, (letra) => `-${letra.toLowerCase()}`);
}

function arquivos(pasta: string): string[] {
	return readdirSync(pasta).flatMap((nome) => {
		const caminho = join(pasta, nome);
		return statSync(caminho).isDirectory() ? arquivos(caminho) : [caminho];
	});
}

describe("paleta", () => {
	it("o @theme de global.css tem exatamente as cores de cores.ts", () => {
		const css = readFileSync(join(ESTILOS, "global.css"), "utf8");
		const noCss = Object.fromEntries(
			[...css.matchAll(/--color-([a-z-]+):\s*(#[0-9a-fA-F]{6})\s*;/g)].map(([, nome, hex]) => [
				nome,
				(hex ?? "").toUpperCase(),
			]),
		);
		const esperado = Object.fromEntries(
			Object.entries(cores).map(([nome, hex]) => [kebab(nome), hex.toUpperCase()]),
		);
		expect(noCss).toEqual(esperado);
	});

	it("tira a paleta padrão do Tailwind, para nenhuma cor fora do design system funcionar", () => {
		const css = readFileSync(join(ESTILOS, "global.css"), "utf8");
		expect(css).toMatch(/--color-\*:\s*initial\s*;/);
	});

	it("nenhuma cor em HEX fora de src/styles/", () => {
		const achados = arquivos(SRC)
			.filter((arquivo) => !arquivo.startsWith(ESTILOS))
			.flatMap((arquivo) =>
				[...readFileSync(arquivo, "utf8").matchAll(/#(?:[0-9a-fA-F]{6}|[0-9a-fA-F]{3})\b/g)].map(
					([hex]) => `${relative(SRC, arquivo)}: ${hex}`,
				),
			);
		expect(achados).toEqual([]);
	});
});
