// O site como sai na publicação: com endereço, fechado (a primeira vez) e aberto aos buscadores (decisão 21).
// Regras: docs/ARCHITECTURE.md §6 e docs/COMPLIANCE.md §1 e §2.
import { existsSync, rmSync } from "node:fs";
import { join } from "node:path";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { metadados } from "../../src/content/inicio";
import { rodape } from "../../src/content/rodape";
import { tratamentos } from "../../src/content/tratamentos";
import { profissional } from "../../src/data/profissional";
import { lerCabecalhosDoSite, type Regra } from "../cabecalhos";
import { conferir } from "../publicacao/regras";
import { servir } from "../publicacao/servir";
import { construir, SITE } from "./publicado";
import { type ArquivoPublicado, paginasDe, textosDe, violacoesDaPasta } from "./varrer";

const ENDERECOS: Record<string, string | undefined> = {
	"index.html": `${SITE}/`,
	"privacidade/index.html": `${SITE}/privacidade/`,
	"404.html": undefined,
};

const meta = (html: string, nome: string) =>
	new RegExp(`<meta (?:name|property)="${nome}" content="([^"]*)"`).exec(html)?.[1];

describe.each([
	{ estado: "fechado", aberto: false },
	{ estado: "aberto aos buscadores", aberto: true },
])("site publicado, $estado", ({ aberto }) => {
	let pasta = "";
	let paginas: ArquivoPublicado[] = [];
	let textos: Record<string, string> = {};

	beforeAll(async () => {
		pasta = await construir({ aberto });
		paginas = paginasDe(pasta);
		textos = Object.fromEntries(textosDe(pasta).map(({ nome, conteudo }) => [nome, conteudo]));
	}, 60_000);

	afterAll(() => rmSync(pasta, { recursive: true, force: true }));

	it("cumpre as regras do CFO/CRO, com noindex só enquanto está fechado", () => {
		expect(violacoesDaPasta(pasta, { exigeNoindex: !aberto })).toEqual([]);
		for (const { nome, conteudo } of paginas) {
			expect(meta(conteudo, "robots"), nome).toBe(aberto ? undefined : "noindex, nofollow");
		}
	});

	it("cada página diz o próprio endereço, menos a 404", () => {
		const canonicos = paginas.map(({ nome, conteudo }) => [
			nome,
			/<link rel="canonical" href="([^"]*)"/.exec(conteudo)?.[1],
		]);
		expect(Object.fromEntries(canonicos)).toEqual(ENDERECOS);
	});

	it("a prévia do link repete o título e a descrição e tem uma imagem que existe", () => {
		for (const { nome, conteudo } of paginas) {
			if (!ENDERECOS[nome]) {
				expect(conteudo, nome).not.toContain('property="og:');
				continue;
			}
			const imagem = meta(conteudo, "og:image") ?? "";
			expect(meta(conteudo, "og:url"), nome).toBe(ENDERECOS[nome]);
			expect(meta(conteudo, "og:title"), nome).toBe(/<title>([^<]*)<\/title>/.exec(conteudo)?.[1]);
			expect(meta(conteudo, "og:description"), nome).toBe(meta(conteudo, "description"));
			expect(imagem, nome).toMatch(new RegExp(`^${SITE}/`));
			expect(existsSync(join(pasta, new URL(imagem).pathname)), nome).toBe(true);
		}
	});

	it("os dados estruturados saem só na inicial", () => {
		const com = paginas.filter(({ conteudo }) => conteudo.includes("application/ld+json"));
		expect(com.map(({ nome }) => nome)).toEqual(["index.html"]);
		const json = /<script type="application\/ld\+json">([\s\S]*?)<\/script>/.exec(
			com[0]?.conteudo ?? "",
		)?.[1];
		expect(JSON.parse(json ?? "")["@graph"][1]).toMatchObject({ "@type": "Person", url: `${SITE}/` });
	});

	it("a CSP vem antes de todo script, também dos dados estruturados", () => {
		for (const { nome, conteudo } of paginas) {
			const politica = conteudo.indexOf('http-equiv="content-security-policy"');
			expect(politica, nome).toBeGreaterThan(-1);
			expect(conteudo.slice(0, politica), nome).not.toContain("<script");
		}
	});

	it("o mapa do site só existe com o site aberto, e lista toda página menos a 404", () => {
		const enderecos = [...(textos["sitemap.xml"] ?? "").matchAll(/<loc>([^<]*)<\/loc>/g)].map(
			([, url]) => url,
		);
		const todas = paginas.flatMap(({ nome }) => ENDERECOS[nome] ?? (nome === "404.html" ? [] : [nome]));
		expect(enderecos.toSorted()).toEqual(aberto ? todas.toSorted() : []);
		expect("sitemap.xml" in textos).toBe(aberto);
	});

	it("o robots.txt não bloqueia nada e só cita o mapa que existe", () => {
		const mapa = aberto ? `\nSitemap: ${SITE}/sitemap.xml\n` : "";
		expect(textos["robots.txt"]).toBe(`User-agent: *\nAllow: /\n${mapa}`);
	});

	it("o llms.txt só existe com o site aberto; identifica o Dr. e traz indicação e riscos", () => {
		expect("llms.txt" in textos).toBe(aberto);
		if (!aberto) return;
		const texto = textos["llms.txt"] ?? "";
		expect(texto).toContain(`${profissional.profissao}: ${profissional.nomeCompleto}, ${profissional.cro}.`);
		expect(texto).toContain(`> ${metadados.descricao}`);
		expect(texto).toContain(rodape.aviso);
		expect(texto).toContain(`${SITE}/privacidade/`);
		for (const { titulo, detalhe } of tratamentos.cartoes) {
			expect(texto).toContain(`### ${titulo}`);
			for (const trecho of [detalhe.indicacao.texto, ...detalhe.cuidados]) {
				if (trecho) expect(texto).toContain(trecho);
			}
		}
	});

	it("passa no verificador do site no ar", async () => {
		// Aberto, o X-Robots-Tag sai de public/_headers junto com o noindex (tests/unit/cabecalhos.test.ts).
		const regras: Regra[] = lerCabecalhosDoSite().map(({ caminho, cabecalhos }) => {
			const { "x-robots-tag": _robos, ...outros } = cabecalhos;
			return { caminho, cabecalhos: aberto ? outros : cabecalhos };
		});
		const resultados = await conferir(SITE, servir(pasta, SITE, regras), { regras, indexavel: aberto });
		expect(resultados.filter(({ problema }) => problema)).toEqual([]);
	});
});
