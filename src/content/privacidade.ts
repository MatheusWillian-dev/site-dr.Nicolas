// Política de privacidade (LGPD, art. 9º). Itens obrigatórios: docs/COMPLIANCE.md §7.3.
// A IA redige e um advogado revisa (#15). Os artigos citados foram conferidos no Planalto em 22 e 23/12/2026; as
// Res. CD/ANPD 19/2024 e 32/2026, na tradução oficial da ANPD para o inglês; os países, nas páginas da Cloudflare e
// do WhatsApp (docs/COMPLIANCE.md §9).
// PENDENTE — validação Dr. Nicolas: política inteira, depois da revisão do advogado. O que falta saber está entre
// colchetes, o que também barra o modo release: outros destinatários e prazo das conversas (Dr.), prazo dos registros
// de acesso (a Cloudflare não publica um número) e mecanismo da transferência internacional (advogado).
import { whatsapp } from "../data/contato";
import { profissional } from "../data/profissional";

export type SecaoPolitica = {
	id: string;
	titulo: string;
	paragrafos: string[];
	itens?: string[];
	/** Parágrafos depois da lista. */
	fechamento?: string[];
	/** Mostra o botão do WhatsApp, o canal do titular. */
	comBotao?: boolean;
};

export const privacidade = {
	titulo: "Política de privacidade",
	descricao: `Como o site do ${profissional.nome}, ${profissional.profissao.toLowerCase()}, trata dados pessoais, conforme a LGPD.`,
	versao: "Versão de 23 de dezembro de 2026.",
	introducao: `Esta política explica que dados pessoais o site do ${profissional.nome} trata, para quê, com quem eles são compartilhados e como você exerce seus direitos, conforme a Lei Geral de Proteção de Dados (Lei 13.709/2018).`,
	botao: "Falar com o Dr. Nicolas",
	secoes: [
		{
			id: "controlador",
			titulo: "Quem cuida dos seus dados",
			paragrafos: [
				`O responsável pelos dados (controlador) é o Dr. ${profissional.nomeCompleto}, ${profissional.profissao.toLowerCase()}, ${profissional.cro}, que atende como profissional autônomo.`,
				"Para qualquer assunto sobre seus dados, fale com ele pelo WhatsApp.",
			],
			comBotao: true,
		},
		{
			id: "site",
			titulo: "O que o site trata",
			paragrafos: [
				"Ao abrir o site, a Cloudflare, empresa que o hospeda, registra dados técnicos do acesso: endereço IP, tipo de navegador, data e hora. Eles servem para manter o site no ar e protegido contra ataques. A base legal é o legítimo interesse (LGPD, art. 7º, IX).",
				"O site não tem formulário, não pede cadastro e não grava cookies de publicidade nem de contagem de visitas. As fontes e as imagens vêm do próprio site, sem pedidos a outras empresas.",
			],
		},
		{
			id: "whatsapp",
			titulo: "Quando você toca no botão do WhatsApp",
			paragrafos: [
				`O botão só abre o WhatsApp com a mensagem “${whatsapp.mensagem}” Nenhum dado seu passa pelo site.`,
				"Na conversa, o Dr. recebe o que você enviar: em geral nome, telefone e, às vezes, informações de saúde, como fotos e exames. Os dados servem para responder, agendar e, se houver atendimento, para o prontuário.",
				"As bases legais são os procedimentos preliminares a um contrato, a seu pedido, para o agendamento (art. 7º, V); a tutela da saúde, para o atendimento (art. 11, II, “f”); e a obrigação legal, para guardar o prontuário (art. 11, II, “a”).",
			],
		},
		{
			id: "compartilhamento",
			titulo: "Com quem os dados são compartilhados",
			paragrafos: [
				"Os dados do acesso ao site ficam com a Cloudflare, que o hospeda. Os da conversa passam pelo WhatsApp, da empresa WhatsApp LLC, do grupo Meta. Também recebem dados de pacientes: [OUTROS DESTINATÁRIOS].",
				"O Dr. não vende dados e não os usa em anúncios.",
			],
		},
		{
			id: "transferencia",
			titulo: "Transferência para outros países",
			paragrafos: [
				"A Cloudflare guarda os registros de acesso em centros de dados nos Estados Unidos e na Europa, para manter o site no ar e protegido. O WhatsApp trata os dados da conversa nos Estados Unidos e em outros países, para entregar as mensagens.",
				"A lei só permite essa transferência em casos definidos (LGPD, art. 33, e Resolução CD/ANPD nº 19/2024). Para a União Europeia, a Islândia, o Liechtenstein e a Noruega, a ANPD já reconheceu que a proteção é adequada (Resolução CD/ANPD nº 32/2026). Para os Estados Unidos e os outros países, a transferência se apoia em: [MECANISMO].",
			],
		},
		{
			id: "guarda",
			titulo: "Por quanto tempo os dados ficam guardados",
			paragrafos: [
				"Os registros de acesso ficam com a Cloudflare por [PRAZO DOS REGISTROS DE ACESSO].",
				"As informações de saúde que entram no atendimento vão para o prontuário, que a lei manda guardar por pelo menos 20 anos depois do último registro (Lei 13.787/2018).",
				"As conversas no WhatsApp, com as fotos e os exames enviados, ficam guardadas por [PRAZO DE GUARDA], virem atendimento ou não, e depois são apagadas.",
			],
		},
		{
			id: "direitos",
			titulo: "Seus direitos",
			paragrafos: ["Pela LGPD (art. 18), você pode pedir a qualquer momento:"],
			itens: [
				"a confirmação de que seus dados são tratados e o acesso a eles;",
				"a correção de dados incompletos, errados ou desatualizados;",
				"a anonimização, o bloqueio ou a eliminação de dados desnecessários, excessivos ou tratados em desacordo com a lei;",
				"a portabilidade dos dados para outro fornecedor de serviço;",
				"a eliminação dos dados tratados com o seu consentimento;",
				"a informação sobre com quem seus dados são compartilhados;",
				"a informação sobre a possibilidade de não dar consentimento e o que acontece nesse caso;",
				"a revogação do consentimento;",
				"a oposição a um tratamento feito sem o seu consentimento, se ele descumprir a lei.",
			],
			fechamento: [
				"Peça pelo WhatsApp, sem custo. A confirmação simples é imediata, e a declaração completa vem em até 15 dias (art. 19). Os outros pedidos são atendidos de imediato; se não for possível, o Dr. responde com o motivo (art. 18, § 4º). Alguns dados não podem ser apagados enquanto a lei exigir a guarda, como o prontuário.",
				"Você também pode reclamar à Agência Nacional de Proteção de Dados (ANPD) ou a um órgão de defesa do consumidor (art. 18, §§ 1º e 8º).",
			],
			comBotao: true,
		},
		{
			id: "seguranca",
			titulo: "Segurança",
			paragrafos: [
				"O site usa conexão segura (HTTPS). Fora os registros de acesso descritos acima, ele não guarda dados de quem o visita. Se houver um incidente de segurança que possa trazer risco ou dano relevante a você, o Dr. avisa você e a ANPD, como manda a lei.",
			],
		},
		{
			id: "mudancas",
			titulo: "Mudanças nesta política",
			paragrafos: ["Quando esta política mudar, a nova versão é publicada nesta página, com a data no topo."],
		},
	] satisfies SecaoPolitica[] as SecaoPolitica[],
} as const;
