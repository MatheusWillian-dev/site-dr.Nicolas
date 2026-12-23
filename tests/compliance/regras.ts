// Regras de conformidade CFO/CRO aplicadas ao HTML gerado.
// Base: Código de Ética Odontológica (arts. 20, 43 e 44) e as decisões de docs/DECISOES.md.
// Os termos são testados sobre texto normalizado: minúsculas, sem acento, espaços simples.

export type Violacao = {
	regra: string;
	detalhe: string;
};

export type Opcoes = {
	/** Nome civil completo, que deve constar em toda página (art. 43). */
	nomeCompleto: string;
	/** Quando `true`, a página precisa sair com `noindex`. */
	exigeNoindex: boolean;
	/** Única mensagem pré-preenchida aceita nos links do WhatsApp (docs/COMPLIANCE.md §1). */
	mensagemWhatsApp: string;
};

/** Links do WhatsApp: só a mensagem neutra, sem nenhum outro parâmetro (dado de saúde é sensível, LGPD art. 11). */
function linksWhatsAppForaDaRegra(html: string, mensagem: string): string[] {
	const hrefs = [...html.matchAll(/href\s*=\s*["']([^"']*(?:wa\.me|whatsapp\.com)[^"']*)["']/gi)].map(
		([, href]) => (href ?? "").replace(/&amp;/g, "&"),
	);
	return hrefs.filter((href) => {
		const url = URL.parse(href);
		if (url?.hostname !== "wa.me") return true;
		const parametros = [...url.searchParams.keys()];
		return parametros.length !== 1 || url.searchParams.get("text") !== mensagem;
	});
}

export const TERMOS_VETADOS: { regra: string; padrao: RegExp }[] = [
	{ regra: "gratuito (arts. 20 e 44)", padrao: /gratuit|\bgratis\b/ },
	{ regra: "sem compromisso (art. 20)", padrao: /sem\s+compromisso/ },
	{ regra: "preço (art. 44)", padrao: /\bprecos?\b|r\$\s*\d/ },
	{ regra: "parcelamento (art. 44)", padrao: /parcel|\bsem\s+juros\b/ },
	{
		regra: "forma de pagamento (art. 44)",
		padrao: /formas?\s+de\s+pagamento|\bpix\b|cartao\s+de\s+credito|cartoes\s+de\s+credito/,
	},
	{ regra: "promoção (art. 44)", padrao: /promoc/ },
	{ regra: "desconto (art. 44)", padrao: /\bdescontos?\b/ },
	{ regra: "barato (art. 44)", padrao: /\bbarat/ },
	{ regra: "brinde ou sorteio (art. 20, VIII e X)", padrao: /\bbrindes?\b|\bsorteios?\b/ },
	{ regra: "garantia de resultado (art. 44)", padrao: /garant/ },
	{ regra: "promessa de ausência de dor (art. 44, I)", padrao: /\bsem\s+dor\b|\bindolor/ },
	{ regra: "promessa de duração (art. 44, I)", padrao: /\bpara\s+sempre\b/ },
	{
		regra: "superlativo (art. 44)",
		padrao: /\bmelhor(es)?\s+(dentistas?|cirurgi|clinicas?|consultorios?|profissiona)/,
	},
	{ regra: "especialista sem registro no CRO-SP", padrao: /especialista|especializad/ },
	// Estavam no design. Só voltam com o comprovante do CRO-SP (docs/COMPLIANCE.md §3).
	{ regra: "especialidade sem registro no CRO-SP", padrao: /implantodon|\bilapeo\b/ },
	// Fatos que o Dr. ainda não confirmou (docs/COMPLIANCE.md §1 e §5). Tire a linha quando ele confirmar.
	{ regra: "consultório sem endereço confirmado", padrao: /\bconsultorio/ },
	{ regra: "urgência 24 horas sem confirmação", padrao: /\b24\s*horas\b|\b24h\b/ },
	{
		regra: "antes e depois sem TCLE e sem consulta ao CRO",
		padrao: /antes\s*(,\s*durante\s+)?e\s+depois|antes\s*\/\s*depois/,
	},
	{ regra: "popular (art. 44, VII)", padrao: /\bpopular/ },
	// Pedido do Dr. (decisão 17 de docs/DECISOES.md): o nome "Santa Rita" nunca aparece no site.
	{ regra: "Santa Rita (pedido do Dr.)", padrao: /\bsanta\s+rita\b/ },
];

/** Áreas de atuação citadas no site. Antes delas vem "clínico geral" (art. 43, §1º; docs/COMPLIANCE.md §3). */
const AREAS_DE_ATUACAO = /lentes? em resina|implantes?|protese|clareamento/;

/** Em cada trecho, a primeira área de atuação precisa vir depois de "clínico geral". */
function areasSemClinicoGeral(trechos: string[]): Violacao[] {
	return trechos.map(normalizar).flatMap((trecho) => {
		const area = AREAS_DE_ATUACAO.exec(trecho);
		if (!area) return [];
		const clinicoGeral = trecho.indexOf("clinico geral");
		if (clinicoGeral !== -1 && clinicoGeral < area.index) return [];
		const detalhe = trecho.slice(Math.max(0, area.index - 40), area.index + area[0].length + 40);
		return [{ regra: "clínico geral antes das áreas de atuação", detalhe }];
	});
}

/** O que os buscadores e a prévia do link mostram: título, descrições e dados estruturados. */
const FORA_DA_PAGINA = [
	/<title[^>]*>([^<]*)<\/title>/gi,
	/<meta[^>]+(?:name|property)=["'](?:description|og:[a-z_:]+)["'][^>]+content=["']([^"']*)["']/gi,
	/<script\b[^>]*application\/ld\+json[^>]*>([\s\S]*?)<\/script>/gi,
];

export function normalizar(texto: string): string {
	return texto.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/\s+/g, " ");
}

/** Tira CSS e scripts; mantém o JSON-LD, que os buscadores leem como conteúdo. */
function semCodigo(html: string): string {
	return html
		.replace(/<style\b[^>]*>[\s\S]*?<\/style>/gi, " ")
		.replace(/<script\b(?![^>]*application\/ld\+json)[^>]*>[\s\S]*?<\/script>/gi, " ");
}

/** O texto que o visitante lê: só o corpo, sem tags. */
export function textoVisivel(html: string): string {
	const corpo = /<body\b[^>]*>([\s\S]*)<\/body>/i.exec(html)?.[1] ?? html;
	return semCodigo(corpo)
		.replace(/<[^>]+>/g, " ")
		.replace(/&nbsp;/g, " ")
		.replace(/\s+/g, " ")
		.trim();
}

function termosVetados(conteudo: string): Violacao[] {
	const pesquisavel = normalizar(conteudo);
	const violacoes: Violacao[] = [];
	for (const { regra, padrao } of TERMOS_VETADOS) {
		const achado = padrao.exec(pesquisavel);
		if (achado) {
			const inicio = Math.max(0, achado.index - 40);
			violacoes.push({
				regra: `termo vetado: ${regra}`,
				detalhe: pesquisavel.slice(inicio, achado.index + achado[0].length + 40),
			});
		}
	}
	return violacoes;
}

/** Arquivos de texto publicados que não são HTML: llms.txt, robots.txt e sitemap. */
export function verificarTexto(texto: string): Violacao[] {
	return [...termosVetados(texto), ...areasSemClinicoGeral([texto])];
}

export function verificarHtml(html: string, opcoes: Opcoes): Violacao[] {
	const conteudo = semCodigo(html);
	const visivel = textoVisivel(html);
	// Procura no HTML, por causa dos atributos e metadados, e no texto sem tags, onde um termo partido se junta.
	const violacoes = termosVetados(`${conteudo}\n${visivel}`);

	// O único contato do site é o WhatsApp do Dr.: nada de telefone nem e-mail.
	if (/href\s*=\s*["']?\s*tel:/i.test(conteudo)) {
		violacoes.push({ regra: "link tel:", detalhe: "há link de telefone na página" });
	}
	if (/href\s*=\s*["']?\s*mailto:/i.test(conteudo)) {
		violacoes.push({ regra: "link mailto:", detalhe: "há link de e-mail na página" });
	}

	for (const href of linksWhatsAppForaDaRegra(conteudo, opcoes.mensagemWhatsApp)) {
		violacoes.push({ regra: "mensagem do WhatsApp", detalhe: href });
	}

	// Identificação obrigatória em toda página (art. 43).
	const texto = normalizar(visivel);
	if (!texto.includes(normalizar(opcoes.nomeCompleto))) {
		violacoes.push({ regra: "identificação", detalhe: "falta o nome completo do profissional" });
	}
	if (!/\bcro-[a-z]{2} \d+/.test(texto)) {
		violacoes.push({ regra: "identificação", detalhe: "falta o número do CRO" });
	}
	if (!texto.includes("cirurgiao-dentista")) {
		violacoes.push({ regra: "identificação", detalhe: 'falta a expressão "cirurgião-dentista"' });
	}

	const foraDaPagina = FORA_DA_PAGINA.flatMap((padrao) => [...html.matchAll(padrao)].map(([, t]) => t ?? ""));
	violacoes.push(...areasSemClinicoGeral([visivel, ...foraDaPagina]));

	// Toda página leva o link da política de privacidade (docs/COMPLIANCE.md §5, rodapé).
	if (!/href\s*=\s*["']\/privacidade\/?(#[^"']*)?["']/i.test(conteudo)) {
		violacoes.push({ regra: "política de privacidade", detalhe: "falta o link para /privacidade/" });
	}

	const temNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
	if (opcoes.exigeNoindex && !temNoindex) {
		violacoes.push({ regra: "noindex", detalhe: "a página precisa sair com noindex até a publicação" });
	}

	return violacoes;
}
