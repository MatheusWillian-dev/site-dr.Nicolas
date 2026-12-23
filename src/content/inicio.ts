// Textos da página inicial (docs/ARCHITECTURE.md §3: nenhum texto do site fica dentro de componente).
// Vêm do design aprovado, ajustados às regras de docs/COMPLIANCE.md. Nome, profissão e CRO vêm de
// src/data/profissional.ts. O que o Dr. ainda não validou leva o marcador de docs/COMPLIANCE.md §6.
import { instagram } from "../data/contato";
import { profissional } from "../data/profissional";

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
	/** Nome da navegação, só para leitor de tela. */
	rotuloNavegacao: "Menu principal",
	abrirMenu: "Abrir menu",
	rotuloMenu: "Menu",
	fecharMenu: "Fechar",
} as const;

/**
 * Título e descrição da página no navegador e no Google. Seguem as mesmas regras do texto (docs/COMPLIANCE.md §2).
 * PENDENTE — validação Dr. Nicolas: descrição.
 */
export const metadados = {
	titulo: `${profissional.nome}, ${profissional.profissao.toLowerCase()}`,
	descricao: `${profissional.nome}, ${profissional.profissao.toLowerCase()}, ${profissional.cro}. Clínico geral: lentes em resina, implantes, próteses e clareamento. A avaliação é marcada pelo WhatsApp.`,
} as const;

export const hero = {
	/** PENDENTE — validação Dr. Nicolas (decisão 13). */
	titulo: "Um plano para o seu sorriso, feito com você.",
	/**
	 * PENDENTE — validação Dr. Nicolas: tratamentos citados e texto. A cidade entra quando ele confirmar.
	 * "Clínico geral" vem antes das áreas de atuação (decisão 23; docs/COMPLIANCE.md §3). A redação passa pelo CRO-SP.
	 */
	texto: `O ${profissional.nome} é clínico geral e trabalha com lentes em resina, implantes, próteses e clareamento. Na avaliação, você entende o diagnóstico e as opções antes de decidir.`,
	botaoPrincipal: "Agendar avaliação",
	botaoSecundario: "Ver tratamentos",
	/** PENDENTE — validação Dr. Nicolas: foto profissional. Até lá, o espaço reservado do design. */
	fotoPendente: "Foto do Dr. Nicolas",
} as const;

/** Complemento só para leitor de tela: diz que os botões de agendar abrem o WhatsApp, e não uma agenda on-line. */
export const botaoWhatsApp = {
	destinoOculto: "pelo WhatsApp",
} as const;

/** PENDENTE — validação Dr. Nicolas: "Fale com o Dr. Nicolas", se for outra pessoa que responde o WhatsApp. */
export const barraContato = {
	texto: "Fale com o Dr. Nicolas",
	botao: "Agendar avaliação",
} as const;

/**
 * PENDENTE — validação Dr. Nicolas: bio (#28), inclusive "Acompanha pessoalmente cada etapa", e formação. Pede
 * comprovante do CRO-SP (docs/COMPLIANCE.md §3). "Trabalha com", como no hero (decisão 23): "se dedica
 * principalmente a" pode soar como especialidade sem registro.
 * Ficam de fora até ele confirmar: os anos de atuação (só com o número exato) e a especialidade do design
 * (Implantodontia e o certificado ILAPEO), que só entra com registro no CRO-SP.
 */
export const sobre = {
	titulo: "Quem vai cuidar de você",
	/** PENDENTE — validação Dr. Nicolas: foto profissional. Até lá, o espaço reservado do design (só no celular). */
	fotoPendente: "Foto do Dr. Nicolas",
	bio: `${profissional.nome} é ${profissional.profissao.toLowerCase()} formado pela UNIFAI, em Adamantina. É clínico geral e trabalha com lentes em resina, implantes, próteses e clareamento. Acompanha pessoalmente cada etapa, da avaliação à manutenção.`,
	ficha: [
		{ rotulo: "Registro", valor: profissional.cro },
		{ rotulo: "Formação", valor: "Odontologia, UNIFAI (Adamantina)" },
	],
} as const;

/** PENDENTE — validação Dr. Nicolas: passos da primeira consulta. */
export const consulta = {
	titulo: "Como é a primeira consulta",
	passos: [
		{
			titulo: "Você agenda",
			texto: "Pelo WhatsApp: o botão Agendar avaliação abre a conversa.",
		},
		{
			titulo: "Avaliação clínica",
			texto: "Exame da boca, conversa sobre o que incomoda e, se for preciso, pedido de radiografias.",
		},
		{
			titulo: "Plano de tratamento",
			texto: "Você recebe as opções, com os riscos, o tempo estimado e os valores de cada uma.",
		},
		{
			titulo: "Início com seu consentimento",
			texto:
				"O tratamento começa depois que você lê e assina o termo de consentimento. Pode ser em outro dia.",
		},
	],
} as const;

export type Pergunta = {
	pergunta: string;
	resposta: string;
	/** Link no fim da resposta, seguido de ponto final. */
	link?: { rotulo: string; href: string };
};

/**
 * PENDENTE — validação Dr. Nicolas: perguntas e respostas. A do WhatsApp só fala em agendar, até ele dizer se também
 * orienta pacientes por lá, o que pede termo de consentimento (docs/PENDENCIAS.md §3). Pelo mesmo motivo, a
 * introdução não convida a perguntar pelo WhatsApp, como fazia o design.
 * Ficam de fora: "O site informa valores?" (Ponto #13 do plano) e, até ele informar, convênios e duração da avaliação.
 */
export const duvidas: { titulo: string; introducao: string; perguntas: Pergunta[] } = {
	titulo: "Dúvidas frequentes",
	introducao: "Não encontrou sua pergunta? Traga para a avaliação.",
	perguntas: [
		{
			pergunta: "Posso tirar dúvidas sobre meu caso pelo WhatsApp?",
			resposta:
				"Pelo WhatsApp você agenda a avaliação. Diagnóstico e indicação de tratamento, só depois do exame clínico.",
		},
		{
			pergunta: "O que levar na avaliação?",
			resposta: "Se tiver radiografias ou exames recentes, traga no dia.",
		},
		{
			pergunta: "Como meus dados são usados?",
			resposta:
				"Para responder, agendar e, se houver atendimento, para o prontuário, que a lei obriga a guardar. O Dr. não vende seus dados nem os usa em anúncios. Detalhes na",
			link: { rotulo: "Política de privacidade", href: "/privacidade/" },
		},
	],
};

/**
 * PENDENTE — validação Dr. Nicolas: horários, o que eles querem dizer (atendimento ou resposta no WhatsApp) e o
 * título, se for outra pessoa que responde.
 * Ficam de fora: o telefone e o botão "Ligar" (decisão 20) e a "Urgência 24 horas", que só entra se ele confirmar.
 */
export const contato = {
	titulo: "Fale com o Dr. Nicolas",
	rotuloHorarios: "Horários de atendimento",
	horarios: [
		{ dia: "Segunda a sexta", horario: "8h às 17h" },
		{ dia: "Sábado", horario: "8h às 12h" },
		{ dia: "Domingo", horario: "Com hora marcada" },
	],
	/** Próximo passo depois do toque no botão (plano, "Jornada até o WhatsApp"). */
	proximosPassos: "A conversa abre no WhatsApp, e por lá você combina a avaliação.",
	botao: "Agendar avaliação",
	instagram: `Instagram @${instagram.usuario}`,
} as const;
