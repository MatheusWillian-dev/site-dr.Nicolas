import { describe, expect, it } from "vitest";
import { normalizar, TERMOS_VETADOS, textoVisivel, verificarHtml } from "../compliance/regras";

const NOME = "Nicolas Wagner Gonfiantini Vidal Leme Camacho";
const OPCOES = { nomeCompleto: NOME, exigeNoindex: true };

function pagina(corpo: string, head = '<meta name="robots" content="noindex, nofollow">'): string {
	return `<html><head>${head}</head><body>${corpo}<footer>Cirurgião-dentista: ${NOME}, CRO-SP 155813</footer></body></html>`;
}

describe("normalizar", () => {
	it("tira acentos, põe em minúsculas e junta espaços", () => {
		expect(normalizar("Promoção  ÚNICA\n")).toBe("promocao unica ");
	});
});

describe("verificarHtml", () => {
	it("aceita uma página com identificação completa e noindex", () => {
		expect(verificarHtml(pagina("<p>Site em construção.</p>"), OPCOES)).toEqual([]);
	});

	it.each([
		["Avaliação gratuita", "gratuito"],
		["Preço especial", "preço"],
		["Parcelamos em 10x", "parcelamento"],
		["Resultado garantido", "garantia"],
		["O melhor dentista da cidade", "superlativo"],
		["Especialista em implantes", "especialista"],
		["Veja o antes e depois", "antes e depois"],
	])("barra %s", (frase, regra) => {
		const violacoes = verificarHtml(pagina(`<p>${frase}</p>`), OPCOES);
		expect(violacoes.map((v) => v.regra).join(" | ")).toContain(regra);
	});

	it("barra links de telefone e de e-mail", () => {
		const html = pagina('<a href="tel:+5511999999999">Ligar</a><a href="mailto:x@y.com">E-mail</a>');
		const regras = verificarHtml(html, OPCOES).map((v) => v.regra);
		expect(regras).toEqual(expect.arrayContaining(["link tel:", "link mailto:"]));
	});

	it("exige nome completo, CRO e cirurgião-dentista", () => {
		const html = '<html><head><meta name="robots" content="noindex"></head><body><p>Olá</p></body></html>';
		const detalhes = verificarHtml(html, OPCOES).map((v) => v.detalhe);
		expect(detalhes).toHaveLength(3);
	});

	it("exige noindex enquanto o site não é indexável", () => {
		const regras = verificarHtml(pagina("<p>Oi</p>", ""), OPCOES).map((v) => v.regra);
		expect(regras).toContain("noindex");
	});

	it("ignora CSS e scripts, mas lê o JSON-LD", () => {
		const css = pagina("<style>.preco{color:red}</style><p>Oi</p>");
		expect(verificarHtml(css, OPCOES)).toEqual([]);
		const jsonLd = pagina('<script type="application/ld+json">{"description":"desconto"}</script>');
		expect(
			verificarHtml(jsonLd, OPCOES)
				.map((v) => v.regra)
				.join(),
		).toContain("desconto");
	});
});

describe("textoVisivel", () => {
	it("devolve só o texto do corpo", () => {
		expect(
			textoVisivel("<html><head><title>T</title></head><body><h1>Oi</h1> <p>mundo</p></body></html>"),
		).toBe("Oi mundo");
	});
});

describe("TERMOS_VETADOS", () => {
	it("cada regra tem nome e padrão", () => {
		for (const termo of TERMOS_VETADOS) {
			expect(termo.regra.length).toBeGreaterThan(0);
			expect(termo.padrao).toBeInstanceOf(RegExp);
		}
	});
});
