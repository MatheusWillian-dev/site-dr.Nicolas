// O verificador do site no ar (tests/publicacao/): um site certo passa, e cada defeito é acusado pelo nome.
import { createHash } from "node:crypto";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Regra } from "../cabecalhos";
import { type Buscar, conferir } from "../publicacao/regras";
import { servir } from "../publicacao/servir";

const SITE = "https://example.com";
const SCRIPT = "document.title";
const HASH = createHash("sha256").update(SCRIPT).digest("base64");
const REGRAS: Regra[] = [
	{ caminho: "/*", cabecalhos: { "x-frame-options": "DENY", "x-robots-tag": "noindex, nofollow" } },
	{ caminho: "/_astro/*", cabecalhos: { "cache-control": "public, immutable" } },
];
const FECHADO = { regras: REGRAS, indexavel: false };

let pasta = "";
let certo: Buscar;

function pagina(caminho?: string): string {
	const canonico = caminho ? `<link rel="canonical" href="${SITE}${caminho}">` : "";
	return `<html><head><meta http-equiv="content-security-policy" content="script-src 'self' 'sha256-${HASH}'">${canonico}<meta name="robots" content="noindex, nofollow"><meta property="og:image" content="${SITE}/link.png"><link rel="stylesheet" href="/_astro/a.css"><script type="application/ld+json">{}</script></head><body><script type="module">${SCRIPT}</script></body></html>`;
}

beforeAll(() => {
	pasta = mkdtempSync(join(tmpdir(), "site-no-ar-"));
	const arquivos = {
		"index.html": pagina("/"),
		"privacidade/index.html": pagina("/privacidade/"),
		"404.html": pagina(),
		"_astro/a.css": "a{}",
		"link.png": "png",
		"robots.txt": "User-agent: *\nAllow: /\n",
	};
	for (const [nome, conteudo] of Object.entries(arquivos)) {
		mkdirSync(dirname(join(pasta, nome)), { recursive: true });
		writeFileSync(join(pasta, nome), conteudo);
	}
	certo = servir(pasta, SITE, REGRAS);
});

afterAll(() => rmSync(pasta, { recursive: true, force: true }));

/** Só o que falhou, como `{ nome: problema }`. */
async function falhas(buscar: Buscar, esperado = FECHADO): Promise<Record<string, string>> {
	const resultados = await conferir(SITE, buscar, esperado);
	return Object.fromEntries(resultados.flatMap(({ nome, problema }) => (problema ? [[nome, problema]] : [])));
}

/** O site certo, com a resposta de um endereço trocada. */
function trocando(endereco: string, troca: (resposta: Response) => Response | Promise<Response>): Buscar {
	return async (url) => {
		const resposta = await certo(url);
		return url === endereco ? troca(resposta) : resposta;
	};
}

function comCabecalho(resposta: Response, nome: string, valor?: string): Response {
	const cabecalhos = new Headers(resposta.headers);
	if (valor === undefined) cabecalhos.delete(nome);
	else cabecalhos.set(nome, valor);
	return new Response(resposta.body, { status: resposta.status, headers: cabecalhos });
}

async function comHtml(resposta: Response, de: string, para: string): Promise<Response> {
	const html = await resposta.text();
	return new Response(html.replace(de, para), { status: resposta.status, headers: resposta.headers });
}

describe("verificador do site no ar", () => {
	it("aprova um site publicado certo", async () => {
		expect(await falhas(certo)).toEqual({});
	});

	it.each<[string, Buscar, string, RegExp]>([
		[
			"cabeçalho de segurança a menos",
			trocando(`${SITE}/`, (r) => comCabecalho(r, "x-frame-options")),
			"página /",
			/^x-frame-options: falta$/,
		],
		[
			"cookie",
			trocando(`${SITE}/privacidade/`, (r) => comCabecalho(r, "set-cookie", "__cf_bm=1")),
			"página /privacidade/",
			/^grava cookie$/,
		],
		[
			"relatório de erro para outro domínio",
			trocando(`${SITE}/`, (r) => comCabecalho(r, "nel", '{"report_to":"cf-nel"}')),
			"página /",
			/^manda relatórios de erro para outro domínio \(nel\)$/,
		],
		[
			"script de outra empresa",
			trocando(`${SITE}/`, (r) =>
				comHtml(r, "</body>", '<script defer src="https://static.example.net/beacon.js"></script></body>'),
			),
			"página /",
			/^script de fora \(https:\/\/static\.example\.net\/beacon\.js\)$/,
		],
		[
			"script de fora escrito sem aspas",
			trocando(`${SITE}/`, (r) => comHtml(r, "</body>", "<script src=/s.js></script></body>")),
			"página /",
			/^script de fora \(\/s\.js\)$/,
		],
		[
			"script embutido que não é do site",
			trocando(`${SITE}/`, (r) => comHtml(r, "</body>", "<script>espiar()</script></body>")),
			"página /",
			/^script de fora \(embutido: espiar\(\)\)$/,
		],
		[
			"página sem compressão",
			trocando(`${SITE}/`, (r) => comCabecalho(r, "content-encoding")),
			"página /",
			/^sem compressão$/,
		],
		[
			"endereço canônico errado",
			trocando(`${SITE}/privacidade/`, (r) => comHtml(r, `${SITE}/privacidade/`, `${SITE}/`)),
			"página /privacidade/",
			/^endereço canônico: https:\/\/example\.com\/$/,
		],
		[
			"endereço errado que responde como se existisse",
			trocando(
				`${SITE}/endereco-que-nao-existe/`,
				(r) => new Response(r.body, { status: 200, headers: r.headers }),
			),
			"página /endereco-que-nao-existe/",
			/^respondeu 200$/,
		],
		[
			"http que não vira https",
			trocando("http://example.com/", () => new Response("oi")),
			"http vira https",
			/^respondeu 200, destino nenhum$/,
		],
		[
			"www que não existe",
			trocando("https://www.example.com/", () => {
				throw new TypeError("fetch failed", { cause: new Error("getaddrinfo ENOTFOUND www.example.com") });
			}),
			"www.example.com leva ao endereço certo",
			/^sem resposta \(getaddrinfo ENOTFOUND www\.example\.com\)$/,
		],
		[
			"política sem o desvio da barra final",
			trocando(`${SITE}/privacidade`, () => new Response("oi")),
			"/privacidade ganha a barra final",
			/^respondeu 200, destino nenhum$/,
		],
		[
			"imagem da prévia que não abre",
			trocando(`${SITE}/link.png`, () => new Response(null, { status: 404 })),
			"imagem da prévia do link",
			/^respondeu 404$/,
		],
		[
			"arquivo com hash sem o cache longo",
			trocando(`${SITE}/_astro/a.css`, (r) => comCabecalho(r, "cache-control", "no-store")),
			"arquivos com hash ficam guardados no navegador",
			/^cache-control: no-store$/,
		],
		[
			"robots.txt que bloqueia o site",
			trocando(`${SITE}/robots.txt`, () => new Response("User-agent: *\nDisallow: /\n")),
			"robots.txt e mapa do site",
			/^robots\.txt diferente do que o site gera$/,
		],
	])("acusa %s, e só isso", async (_defeito, buscar, nome, problema) => {
		expect(await falhas(buscar)).toEqual({ [nome]: expect.stringMatching(problema) });
	});

	it("acusa o site que continua fechado depois de aberto no código", async () => {
		const achadas = await falhas(certo, { regras: REGRAS, indexavel: true });
		expect(achadas["página /"]).toBe("saiu com noindex");
		expect(achadas["robots.txt e mapa do site"]).toBe(
			"robots.txt diferente do que o site gera; sitemap.xml respondeu 404",
		);
	});

	it("fora do ar, nada passa", async () => {
		const buscar: Buscar = () => Promise.reject(new TypeError("fetch failed"));
		const resultados = await conferir(SITE, buscar, FECHADO);
		expect(resultados.filter(({ problema }) => !problema)).toEqual([]);
	});
});
