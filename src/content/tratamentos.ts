// Tratamentos da página inicial. Cada cartão abre no lugar, sem sair da página (decisão 24), com o conteúdo das
// páginas de tratamento do design: indicação, etapas, cuidados e riscos.
// Ficam de fora do design: "Casos tratados" (docs/COMPLIANCE.md §4), os campos sem dado (sessões, prazos, data
// da revisão) e os atenuantes "pouco ou nenhum desgaste" e "pequena cirurgia" (docs/COMPLIANCE.md §5).
// "No consultório" virou "aplicado pelo dentista": o Dr. ainda não tem consultório (docs/COMPLIANCE.md §1).
// Os riscos foram completados pela IA nas revisões de conformidade de 22 e 23/12/2026: omitir risco pode ser
// publicidade enganosa (art. 44, I). O cartão "Clínica geral" não abria no design e foi escrito inteiro pela IA na
// segunda. O termo de consentimento vem sempre antes de qualquer desgaste ou cirurgia.
// PENDENTE — validação Dr. Nicolas: todos os textos de tratamento (#26), inclusive os riscos. Pedem também a revisão
// do CRO-SP.

export type Etapa = { titulo: string; texto: string };
export type Termo = { termo: string; descricao: string };

export type DetalheTratamento = {
	introducao: string;
	indicacao: { texto?: string; itens: string[] };
	/** Bloco a mais, entre a indicação e as etapas: tipos de prótese, métodos de clareamento. */
	extra?: { titulo: string; texto?: string; termos?: Termo[] };
	etapas: Etapa[];
	/** Cuidados e riscos. Nunca vazio (docs/COMPLIANCE.md §2). */
	cuidados: [string, ...string[]];
};

export type Tratamento = {
	id: string;
	titulo: string;
	resumo: string;
	/** Obrigatório: todo cartão abre (decisão 24) e traz os riscos (docs/COMPLIANCE.md §2). */
	detalhe: DetalheTratamento;
};

export const tratamentos = {
	titulo: "Tratamentos",
	introducao: "O Dr. Nicolas é clínico geral. Abra um cartão para ver indicação, etapas, cuidados e riscos.",
	/** Só no celular, onde os cartões ficam num carrossel. */
	dicaDeslizar: "Deslize para ver todos.",
	abrir: "Entender o tratamento",
	rotulos: {
		indicacao: "Quando é indicado",
		etapas: "Como funciona",
		cuidados: "Cuidados e riscos",
	},
	cartoes: [
		{
			id: "lentes",
			titulo: "Lentes em resina composta",
			resumo:
				"Resina aplicada sobre os dentes da frente para ajustar forma, cor e pequenos espaços. Começa com a avaliação e o planejamento do sorriso.",
			detalhe: {
				introducao:
					"Camadas finas de resina, da cor do dente, aplicadas direto sobre os dentes da frente. Servem para ajustar forma, cor e pequenos espaços.",
				indicacao: {
					texto: "Para mudar detalhes do sorriso que incomodam, com os dentes e a gengiva saudáveis.",
					itens: [
						"Dentes com formato irregular ou de tamanhos diferentes",
						"Pequenos espaços entre os dentes da frente",
						"Manchas que o clareamento não resolve",
						"Pontas desgastadas ou pequenas fraturas",
					],
				},
				extra: {
					titulo: "Clareamento, se for indicado, vem antes",
					texto:
						"A resina não clareia depois de aplicada. Por isso, quando há clareamento, ele vem primeiro, e a cor da resina é escolhida para combinar com o novo tom dos dentes.",
				},
				etapas: [
					{
						titulo: "Avaliação e fotos",
						texto: "Exame dos dentes e da gengiva, fotos do sorriso e conversa sobre o que você quer mudar.",
					},
					{
						titulo: "Planejamento",
						texto:
							"Prévia do formato direto na boca, quando indicada, e escolha da cor. Você recebe o plano e o termo de consentimento para ler com calma.",
					},
					{ titulo: "Aplicação", texto: "A resina é colocada em camadas e modelada dente a dente." },
					{
						titulo: "Acabamento e polimento",
						texto: "Ajuste da mordida e polimento da superfície.",
					},
					{
						titulo: "Revisões",
						texto: "Consultas periódicas para repolir e, se preciso, reparar as lentes.",
					},
				],
				cuidados: [
					"Em alguns casos é preciso desgastar o dente, e isso não tem volta. O dente pode ficar sensível. A resina pode manchar com café, chá, vinho e cigarro, e pode lascar ou soltar. Com o tempo, precisa de polimento, reparo ou troca.",
					"Sem boa limpeza, a gengiva pode inflamar e pode surgir cárie na borda da resina.",
					"Quem range os dentes pode precisar de uma placa para dormir. A durabilidade varia de pessoa para pessoa e é explicada na avaliação e no termo de consentimento.",
				],
			},
		},
		{
			id: "implantes",
			titulo: "Implantes dentários",
			resumo:
				"Reposição de dentes perdidos com pino de titânio e coroa. Começa com a avaliação do osso por exame de imagem.",
			detalhe: {
				introducao:
					"O implante é um pino de titânio colocado no osso, no lugar da raiz do dente perdido. Depois da cicatrização, recebe uma coroa feita sob medida.",
				indicacao: {
					texto:
						"Para repor um ou mais dentes perdidos, ou para dar apoio a uma prótese. A indicação depende da quantidade e da qualidade do osso, da saúde da gengiva e da sua saúde geral.",
					itens: [
						"Perda de um dente",
						"Perda de vários dentes, com prótese fixa sobre implantes",
						"Dentadura que não fica firme",
					],
				},
				etapas: [
					{
						titulo: "Avaliação e exames de imagem",
						texto: "Exame clínico e tomografia para medir o osso disponível.",
					},
					{
						titulo: "Planejamento",
						texto:
							"Escolha da posição do implante e do tipo de prótese. Às vezes é preciso um enxerto de osso. Você recebe o plano e o termo de consentimento para ler com calma.",
					},
					{ titulo: "Instalação do implante", texto: "Cirurgia com anestesia local." },
					{
						titulo: "Cicatrização",
						texto:
							"É o tempo para o osso se unir ao implante. Varia de caso para caso, e às vezes se usa uma prótese provisória enquanto isso.",
					},
					{
						titulo: "Coroa e manutenção",
						texto: "Instalação da coroa final e consultas de revisão periódicas.",
					},
				],
				cuidados: [
					"Como em toda cirurgia, pode haver inchaço, dor e sangramento nos primeiros dias. Também há risco de infecção e de dormência no lábio ou no queixo, que pode ser passageira ou permanente.",
					"O implante pode não se unir ao osso e precisar ser retirado. Fumo, diabetes descontrolado e falta de higiene aumentam esse risco. Com o tempo, a gengiva em volta dele pode inflamar e o osso pode diminuir, o que também pode levar à perda do implante. A coroa e o parafuso podem soltar ou quebrar. O enxerto de osso, quando é preciso, também pode infeccionar ou se perder.",
					"Na avaliação, conte todos os remédios que você usa, porque alguns mudam o risco da cirurgia. Os riscos do seu caso são explicados ali e no termo de consentimento.",
				],
			},
		},
		{
			id: "proteses",
			titulo: "Próteses e coroas",
			resumo:
				"Próteses fixas e removíveis e coroas, para repor dentes perdidos ou recuperar dentes muito desgastados ou quebrados.",
			detalhe: {
				introducao:
					"Repõem dentes perdidos ou cobrem dentes muito desgastados. Podem ser fixas, presas em dentes ou implantes, ou removíveis, que você tira para limpar.",
				indicacao: {
					itens: [
						"Dente quebrado ou com restauração muito grande",
						"Dente tratado de canal que ficou frágil",
						"Perda de um ou mais dentes",
						"Dentadura antiga, solta ou desgastada",
					],
				},
				extra: {
					titulo: "Tipos de prótese",
					texto:
						"O tipo certo depende de quantos dentes faltam, da saúde dos dentes que ficaram e do osso. Isso é definido na avaliação.",
					termos: [
						{
							termo: "Coroa",
							descricao:
								"Cobre um dente muito destruído ou tratado de canal, para recuperar a forma e proteger o que resta dele.",
						},
						{
							termo: "Prótese fixa",
							descricao:
								"Repõe um ou mais dentes apoiada nos dentes vizinhos. Fica presa: você não tira para limpar.",
						},
						{
							termo: "Prótese removível",
							descricao:
								"Parcial, presa por grampos nos dentes, ou total, a dentadura. Você tira para limpar.",
						},
						{
							termo: "Prótese sobre implante",
							descricao: "Fixada em implantes, sem apoiar nos dentes vizinhos.",
						},
					],
				},
				etapas: [
					{
						titulo: "Avaliação e radiografias",
						texto:
							"Exame dos dentes, da gengiva e da mordida para escolher o tipo de prótese. Você recebe o plano e o termo de consentimento para ler com calma.",
					},
					{
						titulo: "Preparo e moldagem",
						texto:
							"Nas coroas e próteses fixas sobre dentes, os dentes de apoio são desgastados. Na removível com grampos, às vezes também. Depois vem a moldagem ou o escaneamento da boca.",
					},
					{
						titulo: "Provisória e provas",
						texto:
							"Nas próteses fixas, uma provisória protege o dente enquanto a prótese final é feita. Há provas para acertar cor e encaixe.",
					},
					{
						titulo: "Instalação e ajustes",
						texto: "A prótese é cimentada ou entregue, e a mordida é conferida e ajustada.",
					},
					{
						titulo: "Manutenção",
						texto: "Revisões periódicas e orientação de limpeza para o seu tipo de prótese.",
					},
				],
				cuidados: [
					"Coroas e próteses fixas sobre dentes exigem desgaste dos dentes de apoio, e a removível com grampos também pode exigir. Esse desgaste não tem volta. O dente desgastado pode ficar sensível e, às vezes, precisar de tratamento de canal. A prótese pode soltar ou quebrar, e um problema no dente de apoio pode obrigar a refazê-la.",
					"A fala e a mastigação levam um tempo para se acostumar, principalmente com a removível, que também pode machucar a gengiva. Com o tempo, o osso e a gengiva mudam, e a removível pode afrouxar e precisar de ajuste ou troca.",
					"Sem limpeza diária, com fio dental e escova adequada, a gengiva inflama e pode surgir cárie na borda da prótese. A durabilidade varia de pessoa para pessoa e é explicada na avaliação e no termo de consentimento.",
				],
			},
		},
		{
			id: "clareamento",
			titulo: "Clareamento dental",
			resumo:
				"Com gel aplicado pelo dentista ou em casa, com moldeira, sempre depois de avaliar sensibilidade e restaurações.",
			detalhe: {
				introducao:
					"O clareamento usa um gel para clarear a cor dos dentes. O quanto clareia varia de pessoa para pessoa. O gel pode ser aplicado pelo dentista ou usado em casa, com moldeira, sempre com acompanhamento.",
				indicacao: {
					texto: "Para dentes naturais amarelados, com dentes e gengiva saudáveis.",
					itens: [
						"Dentes que escureceram com o tempo",
						"Manchas de café, chá, vinho ou cigarro",
						"Antes de lentes em resina ou restaurações nos dentes da frente, para acertar a cor",
					],
				},
				extra: {
					titulo: "Com o dentista ou em casa",
					texto:
						"O método é escolhido na avaliação, conforme a sensibilidade dos dentes e a sua rotina. Os dois podem ser combinados.",
					termos: [
						{
							termo: "Aplicado pelo dentista",
							descricao: "Gel mais concentrado, aplicado com a gengiva protegida.",
						},
						{
							termo: "Em casa, com moldeira",
							descricao:
								"Moldeira feita sob medida e gel menos concentrado, que você usa conforme a orientação, com retornos para acompanhar.",
						},
					],
				},
				etapas: [
					{
						titulo: "Avaliação",
						texto:
							"Exame para tratar antes cáries, gengiva inflamada ou sensibilidade. Você recebe o plano e o termo de consentimento.",
					},
					{
						titulo: "Limpeza e registro da cor",
						texto: "Limpeza dos dentes e registro da cor de partida, para comparar depois.",
					},
					{
						titulo: "Clareamento",
						texto:
							"Aplicações feitas pelo dentista, uso da moldeira em casa ou os dois, como foi combinado no plano.",
					},
					{
						titulo: "Acompanhamento",
						texto:
							"Retornos para ver a sensibilidade e a evolução da cor, e orientação de cuidados depois do clareamento.",
					},
				],
				cuidados: [
					"Sensibilidade nos dentes durante o tratamento é comum e costuma passar quando ele termina. O gel pode irritar ou queimar a gengiva se encostar nela. Nos primeiros dias, evite café, vinho, refrigerante de cola e cigarro.",
					"Restaurações, coroas e lentes não mudam de cor e podem precisar ser trocadas para combinar. Algumas manchas, como as causadas por certos remédios na infância, clareiam pouco. Gestantes e lactantes devem adiar o clareamento. O resultado varia de pessoa para pessoa e não é permanente.",
				],
			},
		},
		{
			id: "clinica-geral",
			titulo: "Clínica geral",
			resumo:
				"Restaurações, limpeza, tratamento de canal e extração de siso e de outros dentes. Começa com o exame clínico e, se for preciso, radiografias.",
			detalhe: {
				introducao:
					"São os tratamentos mais comuns para cuidar dos dentes e da gengiva. O que é indicado para você depende do exame clínico.",
				indicacao: {
					itens: [
						"Tártaro ou gengiva que sangra",
						"Cárie, dente quebrado ou restauração com defeito",
						"Dor ou infecção dentro do dente",
						"Siso que causa problema ou dente que não pode ser mantido",
					],
				},
				extra: {
					titulo: "Procedimentos",
					termos: [
						{ termo: "Limpeza", descricao: "Remove a placa e o tártaro dos dentes." },
						{
							termo: "Restauração",
							descricao: "Reconstrói com resina a parte do dente perdida por cárie ou fratura.",
						},
						{
							termo: "Tratamento de canal",
							descricao: "Retira o tecido inflamado ou infectado de dentro do dente, limpa e fecha o canal.",
						},
						{ termo: "Extração", descricao: "Retira o dente, com anestesia local." },
					],
				},
				etapas: [
					{
						titulo: "Avaliação",
						texto: "Exame dos dentes e da gengiva e, se for preciso, radiografias.",
					},
					{
						titulo: "Planejamento",
						texto:
							"O que precisa ser feito e em que ordem. Você recebe o plano e o termo de consentimento para ler com calma.",
					},
					{ titulo: "Tratamento", texto: "Com anestesia local, quando o procedimento pede." },
					{ titulo: "Acompanhamento", texto: "Revisões periódicas e orientação de limpeza em casa." },
				],
				cuidados: [
					"Depois da limpeza ou da restauração, o dente pode ficar sensível por um tempo. A restauração pode soltar, quebrar ou manchar e, com o tempo, precisa de reparo ou troca. Se a cárie for funda, o dente pode precisar de tratamento de canal.",
					"O tratamento de canal pode causar dor nos primeiros dias. Ele pode não resolver a infecção e precisar ser refeito, ou o dente pode ter de ser extraído. O dente tratado fica mais frágil e pode precisar de uma coroa.",
					"A extração é uma cirurgia: pode haver dor, inchaço, sangramento, infecção, dificuldade para abrir a boca e cicatrização demorada. No siso de baixo, há risco de dormência no lábio, no queixo ou na língua, que pode ser passageira ou permanente. Nos dentes de trás, em cima, pode abrir uma passagem para o seio da face.",
					"Na avaliação, conte todos os remédios que você usa, porque alguns mudam o risco da cirurgia. Os riscos do seu caso são explicados ali e no termo de consentimento.",
				],
			},
		},
	] satisfies Tratamento[] as Tratamento[],
} as const;
