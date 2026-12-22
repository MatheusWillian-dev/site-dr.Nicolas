// Textos da página inicial (docs/ARCHITECTURE.md §3: nenhum texto do site fica dentro de componente).
// Vêm do design aprovado. O que o Dr. ainda não validou leva o marcador de docs/COMPLIANCE.md §6.

export type ItemNavegacao = {
	href: `#${string}`;
	rotulo: string;
	/** Rótulo mais curto para o menu do topo, no desktop. */
	rotuloCurto?: string;
};

export const navegacao: ItemNavegacao[] = [
	{ href: "#tratamentos", rotulo: "Tratamentos" },
	{ href: "#sobre", rotulo: "Sobre o Dr. Nicolas", rotuloCurto: "Sobre" },
	{ href: "#consulta", rotulo: "Primeira consulta" },
	{ href: "#duvidas", rotulo: "Dúvidas" },
	{ href: "#contato", rotulo: "Contato" },
];

export const cabecalho = {
	subtitulo: "Odontologia",
	abrirMenu: "Abrir menu",
	rotuloMenu: "Menu",
	fecharMenu: "Fechar",
} as const;

export const hero = {
	/** PENDENTE — validação Dr. Nicolas (decisão 13). */
	titulo: "Um plano para o seu sorriso, feito com você.",
	/**
	 * PENDENTE — validação Dr. Nicolas: tratamentos citados e texto. A cidade entra quando ele confirmar.
	 * "Clínico geral" vem antes das áreas de atuação (decisão 23; docs/COMPLIANCE.md §3). A redação passa pelo CRO-SP.
	 */
	texto:
		"O Dr. Nicolas Camacho é clínico geral e trabalha com lentes em resina, implantes, próteses e clareamento. Na avaliação, você entende o diagnóstico e as opções antes de decidir.",
	botaoPrincipal: "Agendar avaliação",
	botaoSecundario: "Ver tratamentos",
	/** PENDENTE — validação Dr. Nicolas: foto profissional. Até lá, o espaço reservado do design. */
	fotoPendente: "Foto do Dr. Nicolas",
} as const;

/** Complemento só para leitor de tela: diz que os botões de agendar abrem o WhatsApp, e não uma agenda on-line. */
export const botaoWhatsApp = {
	destinoOculto: "pelo WhatsApp",
} as const;

export const barraContato = {
	texto: "Fale com o Dr. Nicolas",
	botao: "Agendar avaliação",
} as const;

/** Seções da página. Os títulos vêm do design; o conteúdo entra na fase 5. */
export const secoes = [
	{ id: "sobre", titulo: "Quem vai cuidar de você" },
	{ id: "tratamentos", titulo: "Tratamentos" },
	{ id: "consulta", titulo: "Como é a primeira consulta" },
	{ id: "duvidas", titulo: "Dúvidas frequentes" },
	{ id: "contato", titulo: "Fale com o Dr. Nicolas" },
] as const;

/** Aviso provisório de cada seção, até a fase 5. */
export const secaoEmPreparo = "Conteúdo em preparação.";
