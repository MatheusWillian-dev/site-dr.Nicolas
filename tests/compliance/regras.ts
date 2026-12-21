// Regras de conformidade CFO/CRO aplicadas ao HTML gerado.
// Base: Código de Ética Odontológica (arts. 20, 43 e 44) e as decisões do plano do site.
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
};

export const TERMOS_VETADOS: { regra: string; padrao: RegExp }[] = [
	{ regra: "gratuito (arts. 20 e 44)", padrao: /gratuit|\bgratis\b/ },
	{ regra: "sem compromisso (art. 20)", padrao: /sem\s+compromisso/ },
	{ regra: "preço (art. 44)", padrao: /\bprecos?\b/ },
	{ regra: "parcelamento (art. 44)", padrao: /parcel/ },
	{ regra: "promoção (art. 44)", padrao: /promoc/ },
	{ regra: "desconto (art. 44)", padrao: /\bdescontos?\b/ },
	{ regra: "barato (art. 44)", padrao: /\bbarat/ },
	{ regra: "brinde ou sorteio (arts. 20 e 44)", padrao: /\bbrindes?\b|\bsorteios?\b/ },
	{ regra: "garantia de resultado (art. 44)", padrao: /garant/ },
	{
		regra: "superlativo (art. 44)",
		padrao: /\bmelhor(es)?\s+(dentistas?|cirurgi|clinicas?|consultorios?|profissiona)/,
	},
	{ regra: "especialista sem registro no CRO-SP", padrao: /especialista|especializad/ },
	{ regra: "antes e depois sem TCLE e sem consulta ao CRO", padrao: /antes\s+e\s+depois/ },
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

export function verificarHtml(html: string, opcoes: Opcoes): Violacao[] {
	const violacoes: Violacao[] = [];
	const conteudo = semCodigo(html);
	const pesquisavel = normalizar(conteudo);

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

	// O único contato do site é o WhatsApp do Dr.: nada de telefone nem e-mail.
	if (/href\s*=\s*["']?\s*tel:/i.test(conteudo)) {
		violacoes.push({ regra: "link tel:", detalhe: "há link de telefone na página" });
	}
	if (/href\s*=\s*["']?\s*mailto:/i.test(conteudo)) {
		violacoes.push({ regra: "link mailto:", detalhe: "há link de e-mail na página" });
	}

	// Identificação obrigatória em toda página (art. 43).
	const texto = normalizar(textoVisivel(html));
	if (!texto.includes(normalizar(opcoes.nomeCompleto))) {
		violacoes.push({ regra: "identificação", detalhe: "falta o nome completo do profissional" });
	}
	if (!/\bcro-[a-z]{2} \d+/.test(texto)) {
		violacoes.push({ regra: "identificação", detalhe: "falta o número do CRO" });
	}
	if (!texto.includes("cirurgiao-dentista")) {
		violacoes.push({ regra: "identificação", detalhe: 'falta a expressão "cirurgião-dentista"' });
	}

	const temNoindex = /<meta[^>]+name=["']robots["'][^>]+content=["'][^"']*noindex/i.test(html);
	if (opcoes.exigeNoindex && !temNoindex) {
		violacoes.push({ regra: "noindex", detalhe: "a página precisa sair com noindex até a publicação" });
	}

	return violacoes;
}
