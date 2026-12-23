// Lê uma pasta de build e aplica nela as regras de conformidade (regras.ts).
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { profissional } from "../../src/data/profissional";
import { type Violacao, verificarHtml, verificarTexto } from "./regras";

export type ArquivoPublicado = { nome: string; conteudo: string };

/** Única mensagem aceita nos links do WhatsApp, copiada de docs/COMPLIANCE.md §1. */
const MENSAGEM_WHATSAPP = "Olá, vim pelo site e gostaria de informações.";

/** Arquivos publicados que buscadores e IAs leem como texto: llms.txt, robots.txt, sitemap, manifestos. */
const EXTENSOES_DE_TEXTO = [".txt", ".xml", ".json", ".webmanifest"];

function ler(pasta: string, extensoes: string[], raiz = pasta): ArquivoPublicado[] {
	return readdirSync(pasta).flatMap((item) => {
		const caminho = join(pasta, item);
		if (statSync(caminho).isDirectory()) return ler(caminho, extensoes, raiz);
		if (!extensoes.some((extensao) => item.endsWith(extensao))) return [];
		const nome = relative(raiz, caminho).split(sep).join("/");
		return [{ nome, conteudo: readFileSync(caminho, "utf8") }];
	});
}

export const paginasDe = (pasta: string) => ler(pasta, [".html"]);
export const textosDe = (pasta: string) => ler(pasta, EXTENSOES_DE_TEXTO);

export function violacoesDaPasta(
	pasta: string,
	{ exigeNoindex }: { exigeNoindex: boolean },
): (Violacao & { arquivo: string })[] {
	const opcoes = {
		nomeCompleto: profissional.nomeCompleto,
		exigeNoindex,
		mensagemWhatsApp: MENSAGEM_WHATSAPP,
	};
	const violacoes = (arquivos: ArquivoPublicado[], verificar: (conteudo: string) => Violacao[]) =>
		arquivos.flatMap(({ nome, conteudo }) =>
			verificar(conteudo).map((violacao) => ({ arquivo: nome, ...violacao })),
		);
	return [
		...violacoes(paginasDe(pasta), (html) => verificarHtml(html, opcoes)),
		...violacoes(textosDe(pasta), verificarTexto),
	];
}
