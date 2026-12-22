// Identificação do profissional: a única fonte destes dados no site.
// Regra de identificação (art. 43 do Código de Ética): docs/COMPLIANCE.md §1.
// PENDENTE — validação Dr. Nicolas: conferir nome civil e CRO com o comprovante do CRO-SP (docs/PENDENCIAS.md §3).
// Os textos de identificação também passam pelo CRO-SP antes da publicação (docs/COMPLIANCE.md §8).

export const profissional = {
	/** Nome curto usado no site (decisão do Dr., 14/12/2026). */
	nome: "Dr. Nicolas Camacho",
	/** Nome civil completo, igual ao registro no CRO-SP. */
	nomeCompleto: "Nicolas Wagner Gonfiantini Vidal Leme Camacho",
	profissao: "Cirurgião-dentista",
	cro: "CRO-SP 155813",
} as const;

/** Enquanto for `false`, toda página sai com `noindex`. Quando pode mudar: decisão 21 de docs/DECISOES.md. */
export const indexavel = false;
