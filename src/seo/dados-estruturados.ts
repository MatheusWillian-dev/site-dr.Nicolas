// Dados estruturados da página inicial (schema.org, em JSON-LD): dizem aos buscadores quem é o Dr.
// Seguem docs/COMPLIANCE.md §1 e §2. O tipo é `Person`: no schema.org, `Dentist` é um estabelecimento, e o Dr. ainda não
// disse onde atende. Esse tipo só entra, com endereço e horários, quando ele disser e autorizar a publicação.
// De propósito, não há telefone, e-mail nem Instagram (decisão 20), nem preço.
import { metadados } from "../content/inicio";
import { profissional } from "../data/profissional";

/** JSON para um `<script>` com `set:html`. O `<` sai escapado: nenhum texto consegue fechar a tag. */
export function dadosEstruturados(site: URL): string {
	const inicio = site.href;
	const [conselho, inscricao] = profissional.cro.split(" ");
	const dados = {
		"@context": "https://schema.org",
		"@graph": [
			{
				"@type": "WebSite",
				"@id": `${inicio}#site`,
				url: inicio,
				name: profissional.nome,
				inLanguage: "pt-BR",
				publisher: { "@id": `${inicio}#dentista` },
			},
			{
				"@type": "Person",
				"@id": `${inicio}#dentista`,
				url: inicio,
				name: profissional.nome,
				alternateName: profissional.nomeCompleto,
				jobTitle: profissional.profissao,
				description: metadados.descricao,
				identifier: { "@type": "PropertyValue", propertyID: conselho, value: inscricao },
			},
		],
	};
	return JSON.stringify(dados).replaceAll("<", "\\u003c");
}
