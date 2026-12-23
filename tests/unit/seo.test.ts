// Dados para buscadores e para a prévia do link (docs/ARCHITECTURE.md §6).
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { metadados } from "../../src/content/inicio";
import { profissional } from "../../src/data/profissional";
import { dadosEstruturados } from "../../src/seo/dados-estruturados";
import { imagemDoLink } from "../../src/seo/imagem-do-link";

describe("dados estruturados", () => {
	const texto = dadosEstruturados(new URL("https://example.com"));
	const [site, pessoa] = JSON.parse(texto)["@graph"];

	it("dizem o nome do site e quem é o Dr.", () => {
		expect(site).toMatchObject({ "@type": "WebSite", url: "https://example.com/", name: profissional.nome });
		expect(site.publisher).toEqual({ "@id": pessoa["@id"] });
		expect(pessoa).toMatchObject({
			"@type": "Person",
			name: profissional.nome,
			alternateName: profissional.nomeCompleto,
			jobTitle: "Cirurgião-dentista",
			description: metadados.descricao,
			identifier: { propertyID: "CRO-SP", value: "155813" },
		});
	});

	// Horário é de um lugar, e o Dr. ainda não disse onde atende. O Instagram é exceção só no Contato (decisão 20).
	it.each([
		"telephone",
		"email",
		"address",
		"openingHoursSpecification",
		"priceRange",
		"aggregateRating",
		"medicalSpecialty",
		"sameAs",
	])("não têm %s (decisão 20; docs/COMPLIANCE.md §1 a §4)", (campo) => {
		expect(texto).not.toContain(`"${campo}"`);
	});
});

describe("imagem da prévia do link", () => {
	const png = readFileSync(`public${imagemDoLink.caminho}`);

	it("é um PNG do tamanho declarado, até 200 KB", () => {
		expect(png.subarray(1, 4).toString()).toBe("PNG");
		expect([png.readUInt32BE(16), png.readUInt32BE(20)]).toEqual([imagemDoLink.largura, imagemDoLink.altura]);
		expect(png.length).toBeLessThanOrEqual(200 * 1024);
	});

	// O texto da imagem não se lê por código. Se este teste falhar, os dados do Dr. mudaram: rode
	// `npm run imagem-do-link`, olhe a imagem e só então atualize o texto daqui.
	it("mostra os dados atuais do Dr.", () => {
		expect(imagemDoLink.alt).toBe("Dr. Nicolas Camacho, cirurgião-dentista, CRO-SP 155813");
	});
});
