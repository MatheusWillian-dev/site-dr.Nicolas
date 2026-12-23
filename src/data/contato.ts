// Contato do site: só o WhatsApp do Dr. (decisão 20), com a mensagem neutra de docs/COMPLIANCE.md §1.
// PENDENTE — validação Dr. Nicolas: número do WhatsApp e se é conta Business ou pessoal (docs/PENDENCIAS.md §3).
// Até o número ser confirmado, o site usa um número provisório, que não pode ser publicado.

export const whatsapp = {
	/** Só dígitos, com DDI e DDD. Provisório. */
	numero: "5500000000000",
	numeroProvisorio: true,
	mensagem: "Olá, vim pelo site e gostaria de informações.",
} as const;

/** Link que abre a conversa com a mensagem neutra. Nunca leva tratamento, sintoma ou origem na URL. */
export function linkWhatsApp(): string {
	return `https://wa.me/${whatsapp.numero}?text=${encodeURIComponent(whatsapp.mensagem)}`;
}

// PENDENTE — validação Dr. Nicolas: autorizar o perfil do Instagram no site (vem do design aprovado). O dono também
// precisa dizer se ele cabe na decisão 20 (docs/PENDENCIAS.md §2). É só um link: o site não carrega nada de lá.
export const instagram = {
	usuario: "gonfiantinick",
	url: "https://www.instagram.com/gonfiantinick/",
} as const;
