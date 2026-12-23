import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterEach, describe, expect, it } from "vitest";
import {
	bloqueiosDaFonte,
	bloqueiosDoHtml,
	bloqueiosDosDados,
	MARCADOR_PENDENTE,
	verificarRelease,
} from "../../src/integracoes/release";

const RODAPE = '<footer><a href="/privacidade/">Política de privacidade</a></footer>';

function pagina(corpo: string): { caminho: string; conteudo: string } {
	return { caminho: "index.html", conteudo: `<html><body>${corpo}${RODAPE}</body></html>` };
}

describe("modo release: fonte", () => {
	it("barra arquivo com o marcador de pendência", () => {
		const bloqueios = bloqueiosDaFonte([
			{ caminho: "src/content/inicio.ts", conteudo: `// ${MARCADOR_PENDENTE}: título\nexport const a = 1;` },
			{ caminho: "src/data/outro.ts", conteudo: "export const b = 2;" },
		]);
		expect(bloqueios).toEqual([
			{ motivo: "texto ou dado sem validação do Dr.", onde: "src/content/inicio.ts:1" },
		]);
	});

	it("aceita a fonte sem marcador", () => {
		expect(bloqueiosDaFonte([{ caminho: "src/a.ts", conteudo: "export const a = 1;" }])).toEqual([]);
	});
});

describe("modo release: dados", () => {
	it.each([
		["marcado como provisório", { numero: "5511999999999", numeroProvisorio: true }],
		["de mentira, mesmo sem a marca", { numero: "5500000000000", numeroProvisorio: false }],
		["sem o código do país", { numero: "11999999999", numeroProvisorio: false }],
	])("barra o número do WhatsApp %s", (_caso, dados) => {
		expect(bloqueiosDosDados(dados)).toEqual([
			{ motivo: "número do WhatsApp provisório ou inválido", onde: "src/data/contato.ts" },
		]);
	});

	it("aceita o número confirmado, celular ou fixo", () => {
		expect(bloqueiosDosDados({ numero: "5511999999999", numeroProvisorio: false })).toEqual([]);
		expect(bloqueiosDosDados({ numero: "551133334444", numeroProvisorio: false })).toEqual([]);
	});
});

describe("modo release: HTML", () => {
	it("aceita página sem espaço reservado e com o link da política", () => {
		expect(bloqueiosDoHtml([pagina("<main><h1>Início</h1></main>")])).toEqual([]);
	});

	it.each([
		["<p>Conteúdo em preparação.</p>", "aviso de conteúdo em preparação"],
		['<div class="foto-pendente">Foto</div>', "espaço reservado para foto"],
		["<p>Atende em [CIDADE].</p>", "campo a preencher entre colchetes"],
		["<p>Cerca de [XX] minutos.</p>", "campo a preencher entre colchetes"],
		["<p>[CONFIRMAR: convênios]</p>", "campo a preencher entre colchetes"],
	])("barra %s", (corpo, motivo) => {
		expect(bloqueiosDoHtml([pagina(corpo)]).map((bloqueio) => bloqueio.motivo)).toContain(motivo);
	});

	it("barra campo a preencher também na descrição da página", () => {
		const conteudo = `<html><head><meta name="description" content="Atende em [CIDADE]"></head><body>${RODAPE}</body></html>`;
		expect(bloqueiosDoHtml([{ caminho: "index.html", conteudo }]).map((b) => b.motivo)).toEqual([
			"campo a preencher entre colchetes",
		]);
	});

	it("não confunde colchetes de script, de estilo ou de classe com campo a preencher", () => {
		const corpo =
			'<style>[data-x]{color:red}</style><script>const A = [X];</script><p class="max-w-[34em] tracking-[-0.01em] [animation-delay:80ms]">Texto.</p>';
		expect(bloqueiosDoHtml([pagina(corpo)])).toEqual([]);
	});

	it("barra página sem o link da política de privacidade", () => {
		const semLink = { caminho: "404.html", conteudo: "<html><body><p>Página</p></body></html>" };
		expect(bloqueiosDoHtml([semLink])).toEqual([
			{ motivo: "falta o link da política de privacidade", onde: "404.html" },
		]);
	});
});

describe("modo release: projeto inteiro", () => {
	let raiz = "";

	function gravar(caminho: string, conteudo: string) {
		const arquivo = join(raiz, caminho);
		mkdirSync(join(arquivo, ".."), { recursive: true });
		writeFileSync(arquivo, conteudo);
	}

	afterEach(() => rmSync(raiz, { recursive: true, force: true }));

	it("lê src/ e public/, mas não acusa a própria pasta de integrações", () => {
		raiz = mkdtempSync(join(tmpdir(), "release-"));
		gravar("src/content/inicio.ts", `// ${MARCADOR_PENDENTE}`);
		gravar("src/integracoes/release.ts", `// ${MARCADOR_PENDENTE}`);
		gravar("public/llms.txt", `# Dr. Nicolas\n${MARCADOR_PENDENTE}`);
		gravar("dist/index.html", pagina("<p>Oi</p>").conteudo);
		const onde = verificarRelease(raiz, join(raiz, "dist"))
			.filter(({ motivo }) => motivo === "texto ou dado sem validação do Dr.")
			.map((bloqueio) => bloqueio.onde);
		expect(onde).toEqual(["src/content/inicio.ts:1", "public/llms.txt:2"]);
	});

	it("barra campo a preencher também nos arquivos de texto publicados, como llms.txt", () => {
		raiz = mkdtempSync(join(tmpdir(), "release-"));
		gravar("src/a.ts", "export const a = 1;");
		gravar("dist/index.html", pagina("<p>Oi</p>").conteudo);
		gravar("dist/llms.txt", "# Dr. Nicolas\nAtende em [CIDADE].");
		gravar("dist/site.webmanifest", '{"icons":["a.png"]}');
		expect(verificarRelease(raiz, join(raiz, "dist"))).toContainEqual({
			motivo: "campo a preencher entre colchetes",
			onde: "llms.txt",
		});
		expect(verificarRelease(raiz, join(raiz, "dist")).map((bloqueio) => bloqueio.onde)).not.toContain(
			"site.webmanifest",
		);
	});

	it("barra a publicação sem o endereço final do site", () => {
		raiz = mkdtempSync(join(tmpdir(), "release-"));
		gravar("src/a.ts", "export const a = 1;");
		gravar("dist/index.html", pagina("<p>Oi</p>").conteudo);
		const semEndereco = { motivo: "endereço final do site ausente", onde: "SITE_URL" };
		expect(verificarRelease(raiz, join(raiz, "dist"))).toContainEqual(semEndereco);
		expect(verificarRelease(raiz, join(raiz, "dist"), "https://example.com")).not.toContainEqual(semEndereco);
	});

	it("funciona sem a pasta public/, que ainda não existe", () => {
		raiz = mkdtempSync(join(tmpdir(), "release-"));
		gravar("src/a.ts", "export const a = 1;");
		gravar("dist/index.html", pagina("<p>Oi</p>").conteudo);
		expect(() => verificarRelease(raiz, join(raiz, "dist"))).not.toThrow();
	});
});
