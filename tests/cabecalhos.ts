// Lê public/_headers, no formato da Cloudflare: um caminho por linha e, recuados embaixo dele, os seus cabeçalhos.
import { readFileSync } from "node:fs";

export type Regra = { caminho: string; cabecalhos: Record<string, string> };

export function lerCabecalhos(texto: string): Regra[] {
	const regras: Regra[] = [];
	for (const [indice, linha] of texto.split("\n").entries()) {
		if (/^\s*(#|$)/.test(linha)) continue;
		if (/^\S/.test(linha)) {
			regras.push({ caminho: linha.trim(), cabecalhos: {} });
			continue;
		}
		const [, nome, valor] = /^\s+([A-Za-z-]+): (\S.*)$/.exec(linha) ?? [];
		const regra = regras.at(-1);
		if (!nome || !valor || !regra) throw new Error(`_headers, linha ${indice + 1} inválida: ${linha}`);
		regra.cabecalhos[nome.toLowerCase()] = valor;
	}
	return regras;
}

/** Cabeçalhos de um caminho: a soma das regras que combinam com ele. `*` só é aceito no fim da regra. */
export function cabecalhosDe(regras: Regra[], caminho: string): Record<string, string> {
	const combinam = regras.filter((regra) =>
		regra.caminho.endsWith("*") ? caminho.startsWith(regra.caminho.slice(0, -1)) : caminho === regra.caminho,
	);
	return Object.assign({}, ...combinam.map((regra) => regra.cabecalhos));
}

export function lerCabecalhosDoSite(): Regra[] {
	return lerCabecalhos(readFileSync("public/_headers", "utf8"));
}
