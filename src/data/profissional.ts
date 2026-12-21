// Identificação do profissional: a única fonte destes dados no site.
// O CFO exige nome, a expressão "cirurgião-dentista" e o número do CRO em toda peça de divulgação.

export const profissional = {
	/** Nome curto usado no site (decisão do Dr., 14/12/2026). */
	nome: "Dr. Nicolas Camacho",
	/** Nome civil completo, igual ao registro no CRO-SP. */
	nomeCompleto: "Nicolas Wagner Gonfiantini Vidal Leme Camacho",
	profissao: "Cirurgião-dentista",
	cro: "CRO-SP 155813",
} as const;

/** Enquanto for `false`, toda página sai com `noindex`. Só muda com aprovação escrita do Dr. e do CRO. */
export const indexavel = false;
