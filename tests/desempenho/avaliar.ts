/** Uma medida com o limite que bloqueia a entrega: piso (nota) ou teto (tempo, tamanho). */
export type Medida = { nome: string; valor: number } & ({ piso: number } | { teto: number });

/** Valor do meio de uma quantidade ímpar de rodadas. */
export function mediana(valores: number[]): number {
	return valores.toSorted((a, b) => a - b)[Math.floor(valores.length / 2)] ?? Number.NaN;
}

/** Medidas fora do limite. Uma que falhou (NaN) também reprova: por isso a comparação é negada. */
export function reprovadas(medidas: Medida[]): Medida[] {
	return medidas.filter((medida) =>
		"piso" in medida ? !(medida.valor >= medida.piso) : !(medida.valor <= medida.teto),
	);
}
