// llms.txt (llmstxt.org): o site resumido para assistentes de IA. Só repete textos do site, com a mesma validação deles.
// Quando o tratamento é indicado e os riscos vão junto de cada um: sem eles, o resumo poderia ser publicidade enganosa
// (docs/COMPLIANCE.md §2). O nome entre colchetes deixa o arquivo não existir: ver `rotaSeAberto`.
import type { APIRoute, GetStaticPaths } from "astro";
import { metadados } from "../content/inicio";
import { privacidade } from "../content/privacidade";
import { rodape } from "../content/rodape";
import { tratamentos } from "../content/tratamentos";
import { profissional } from "../data/profissional";
import { paginas, rotaSeAberto } from "../seo/paginas";

export const getStaticPaths: GetStaticPaths = () => rotaSeAberto({ resumo: "llms" });

export const GET: APIRoute = ({ site }) => {
	const { indicacao, cuidados } = tratamentos.rotulos;
	const cartoes = tratamentos.cartoes.map(({ titulo, resumo, detalhe }) =>
		[
			`### ${titulo}`,
			resumo,
			...(detalhe.indicacao.texto ? [`${indicacao}: ${detalhe.indicacao.texto}`] : []),
			`${cuidados}: ${detalhe.cuidados.join(" ")}`,
		].join("\n\n"),
	);
	return new Response(`# ${profissional.nome}

> ${metadados.descricao}

${profissional.profissao}: ${profissional.nomeCompleto}, ${profissional.cro}.

${rodape.aviso}

## ${tratamentos.titulo}

${cartoes.join("\n\n")}

## Páginas

- [${metadados.titulo}](${new URL(paginas.inicio, site).href})
- [${privacidade.titulo}](${new URL(paginas.privacidade, site).href})
`);
};
