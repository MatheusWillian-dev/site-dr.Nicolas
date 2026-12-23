import { describe, expect, it } from "vitest";
import { lerEndereco } from "../../src/integracoes/endereco";

describe("endereço final do site (SITE_URL)", () => {
	it.each([undefined, ""])("sem valor (%j), o site sai sem endereço", (valor) => {
		expect(lerEndereco(valor)).toBeUndefined();
	});

	it.each(["https://exemplo.com.br", "https://exemplo.com.br/", "HTTPS://Exemplo.com.br"])(
		"aceita %s, com ou sem barra no fim",
		(valor) => {
			expect(lerEndereco(valor)).toBe("https://exemplo.com.br");
		},
	);

	it.each([
		"http://exemplo.com.br",
		"exemplo.com.br",
		"https://localhost",
		"https://exemplo.com.br:8443",
		"https://exemplo.com.br/inicio",
		"https://exemplo.com.br/?a=1",
		"https://alguem@exemplo.com.br",
	])("recusa %s e diz o formato certo", (valor) => {
		expect(() => lerEndereco(valor)).toThrow(/SITE_URL inválida: use só https e o domínio/);
	});
});
