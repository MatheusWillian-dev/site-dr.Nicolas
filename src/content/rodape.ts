// Rodapé de todas as páginas. A identificação (nome civil completo, profissão e CRO) vem de src/data/profissional.ts.
// O design também tinha "Termos de uso", que não existe, e o e-mail do encarregado, que fica de fora enquanto o
// canal do titular for o WhatsApp (docs/COMPLIANCE.md §7.3 e §7.4).

// PENDENTE — validação Dr. Nicolas: textos do rodapé.
export const rodape = {
	subtitulo: "Odontologia",
	rotuloNavegacao: "Privacidade",
	links: [
		{ href: "/privacidade/", rotulo: "Política de privacidade" },
		{ href: "/privacidade/#direitos", rotulo: "Seus direitos sobre seus dados" },
	],
	aviso: "As informações deste site são educativas e não substituem a avaliação clínica.",
} as const;
