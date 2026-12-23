// Modo de publicação (docs/COMPLIANCE.md §6). Com SITE_RELEASE=1, o build falha enquanto houver texto ou dado
// que o Dr. não validou, dado provisório, espaço reservado no HTML, página sem o link da política de privacidade ou
// falta do endereço final do site.
// Sem SITE_RELEASE=1, nada muda: o site em construção continua saindo com os marcadores, sempre com noindex.
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative, sep } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import { whatsapp } from "../data/contato";

/** Marcador de docs/COMPLIANCE.md §6, montado em partes para este arquivo não acusar a si mesmo. */
export const MARCADOR_PENDENTE = ["PENDENTE", "validação Dr. Nicolas"].join(" — ");

export type Arquivo = { caminho: string; conteudo: string };
export type Bloqueio = { motivo: string; onde: string };

const ESPACOS_RESERVADOS: { motivo: string; padrao: RegExp }[] = [
	{ motivo: "aviso de conteúdo em preparação", padrao: /em prepara[cç][aã]o/i },
	{ motivo: "espaço reservado para foto", padrao: /\bfoto-pendente/ },
	// Campos do design ainda sem dado: [CIDADE], [XX], [X a Y], [DATA], [CONFIRMAR: ...].
	{ motivo: "campo a preencher entre colchetes", padrao: /\[(?:[A-ZÀ-Ú]{2,}|X a Y)[^\]]*\]/ },
];

/** Arquivos com o marcador de pendência, com a linha da primeira ocorrência. */
export function bloqueiosDaFonte(arquivos: Arquivo[]): Bloqueio[] {
	return arquivos.flatMap(({ caminho, conteudo }) => {
		const linha = conteudo.split("\n").findIndex((texto) => texto.includes(MARCADOR_PENDENTE));
		return linha === -1
			? []
			: [{ motivo: "texto ou dado sem validação do Dr.", onde: `${caminho}:${linha + 1}` }];
	});
}

/** Só dígitos: 55, DDD sem zero e o número, celular ou fixo. O número provisório tem DDD "00" e não passa. */
const NUMERO_DO_BRASIL = /^55[1-9]{2}\d{8,9}$/;

export function bloqueiosDosDados(dados: { numero: string; numeroProvisorio: boolean }): Bloqueio[] {
	return dados.numeroProvisorio || !NUMERO_DO_BRASIL.test(dados.numero)
		? [{ motivo: "número do WhatsApp provisório ou inválido", onde: "src/data/contato.ts" }]
		: [];
}

/** O HTML sem CSS e sem scripts. Classes e atributos ficam: o espaço da foto e a descrição da página estão neles. */
function semCodigo(html: string): string {
	return html.replace(/<(style|script)\b[^>]*>[\s\S]*?<\/\1>/gi, " ");
}

/** Espaços reservados em qualquer arquivo publicado, inclusive os que não são HTML, como `llms.txt`. */
export function bloqueiosDoTexto(arquivos: Arquivo[]): Bloqueio[] {
	return arquivos.flatMap(({ caminho, conteudo }) =>
		ESPACOS_RESERVADOS.filter(({ padrao }) => padrao.test(conteudo)).map(({ motivo }) => ({
			motivo,
			onde: caminho,
		})),
	);
}

export function bloqueiosDoHtml(paginas: Arquivo[]): Bloqueio[] {
	return paginas.flatMap(({ caminho, conteudo }) => {
		const html = semCodigo(conteudo);
		const bloqueios = bloqueiosDoTexto([{ caminho, conteudo: html }]);
		if (!/href\s*=\s*["']\/privacidade\/?["']/i.test(html)) {
			bloqueios.push({ motivo: "falta o link da política de privacidade", onde: caminho });
		}
		return bloqueios;
	});
}

function lerArquivos(pasta: string, raiz: string, aceita: (caminho: string) => boolean): Arquivo[] {
	return readdirSync(pasta).flatMap((nome) => {
		const caminho = join(pasta, nome);
		if (statSync(caminho).isDirectory()) return lerArquivos(caminho, raiz, aceita);
		const relativo = relative(raiz, caminho).split(sep).join("/");
		return aceita(relativo) ? [{ caminho: relativo, conteudo: readFileSync(caminho, "utf8") }] : [];
	});
}

/** Junta os bloqueios da fonte (`src/`, menos esta pasta, e `public/`), dos dados, do endereço e do que sai em `dist/`. */
export function verificarRelease(raiz: string, dist: string, site?: string): Bloqueio[] {
	const fonte = ["src", "public"]
		.map((pasta) => join(raiz, pasta))
		.filter((pasta) => existsSync(pasta))
		.flatMap((pasta) => lerArquivos(pasta, raiz, (caminho) => !caminho.startsWith("src/integracoes/")));
	const paginas = lerArquivos(dist, dist, (caminho) => caminho.endsWith(".html"));
	const textos = lerArquivos(dist, dist, (caminho) => /\.(txt|xml|json|webmanifest)$/.test(caminho));
	return [
		...bloqueiosDaFonte(fonte),
		...bloqueiosDosDados(whatsapp),
		...(site ? [] : [{ motivo: "endereço final do site ausente", onde: "SITE_URL" }]),
		...bloqueiosDoHtml(paginas),
		...bloqueiosDoTexto(textos),
	];
}

/** Integração do Astro: só age com SITE_RELEASE=1, depois do build, e faz o build falhar se houver bloqueio. */
export function modoRelease(): AstroIntegration {
	let site: string | undefined;
	return {
		name: "modo-release",
		hooks: {
			"astro:config:done": ({ config }) => {
				site = config.site;
			},
			"astro:build:done": ({ dir, logger }) => {
				if (process.env.SITE_RELEASE !== "1") return;
				const bloqueios = verificarRelease(process.cwd(), fileURLToPath(dir), site);
				if (bloqueios.length === 0) {
					logger.info("Modo release: nenhum bloqueio.");
					return;
				}
				const lista = bloqueios.map(({ motivo, onde }) => `- ${motivo} (${onde})`).join("\n");
				throw new Error(`Modo release: a publicação está bloqueada (docs/COMPLIANCE.md §6).\n${lista}`);
			},
		},
	};
}
