import { describe, expect, it } from "vitest";
import {
	normalizar,
	TERMOS_VETADOS,
	textoVisivel,
	verificarHtml,
	verificarTexto,
} from "../compliance/regras";

const NOME = "Nicolas Wagner Gonfiantini Vidal Leme Camacho";
const MENSAGEM = "Olá, vim pelo site e gostaria de informações.";
const OPCOES = { nomeCompleto: NOME, exigeNoindex: true, mensagemWhatsApp: MENSAGEM };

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
		["Fotos de antes, durante e depois", "antes e depois"],
		["Casos antes/depois", "antes e depois"],
		["Formas de pagamento facilitadas", "pagamento"],
		["Aceitamos Pix", "pagamento"],
		["Cartão de crédito", "pagamento"],
		["Tratamento popular", "popular"],
		["Atendimento na Santa Rita", "Santa Rita"],
		["Hospital Santa  Rita", "Santa Rita"],
	])("barra %s", (frase, regra) => {
		const violacoes = verificarHtml(pagina(`<p>${frase}</p>`), OPCOES);
		expect(violacoes.map((v) => v.regra).join(" | ")).toContain(regra);
	});

	it("barra links de telefone e de e-mail", () => {
		const html = pagina('<a href="tel:+5511999999999">Ligar</a><a href="mailto:x@y.com">E-mail</a>');
		const regras = verificarHtml(html, OPCOES).map((v) => v.regra);
		expect(regras).toEqual(expect.arrayContaining(["link tel:", "link mailto:"]));
	});

	it("aceita link do WhatsApp com a mensagem neutra", () => {
		const href = `https://wa.me/5511999999999?text=${encodeURIComponent(MENSAGEM)}`;
		expect(verificarHtml(pagina(`<a href="${href}">WhatsApp</a>`), OPCOES)).toEqual([]);
	});

	it.each([
		[
			"mensagem que cita tratamento",
			`https://wa.me/5511999999999?text=${encodeURIComponent("Quero clareamento")}`,
		],
		["link sem a mensagem", "https://wa.me/5511999999999"],
		[
			"parâmetro a mais na URL",
			`https://wa.me/5511999999999?text=${encodeURIComponent(MENSAGEM)}&origem=hero`,
		],
		["api.whatsapp.com", "https://api.whatsapp.com/send?phone=5511999999999&amp;text=Dor%20de%20dente"],
	])("barra link do WhatsApp com %s", (_caso, href) => {
		const regras = verificarHtml(pagina(`<a href="${href}">WhatsApp</a>`), OPCOES).map((v) => v.regra);
		expect(regras).toContain("mensagem do WhatsApp");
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

describe("verificarTexto", () => {
	it("barra termos vetados em arquivos de texto, como llms.txt e robots.txt", () => {
		const regras = verificarTexto("# Dr. Nicolas\nAtende na Santa Rita, com desconto.").map((v) => v.regra);
		expect(regras.join(" | ")).toContain("Santa Rita");
		expect(regras.join(" | ")).toContain("desconto");
	});

	it("aceita um arquivo sem termos vetados", () => {
		expect(verificarTexto("User-agent: *\nAllow: /\n")).toEqual([]);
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
