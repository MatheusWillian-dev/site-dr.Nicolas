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
