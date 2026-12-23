// Endereço final do site. Vem da variável SITE_URL, que só existe na publicação (docs/PUBLICACAO.md). Sem ela, o build
// sai sem endereço canônico, prévia do link, dados estruturados nem mapa do site.

/** Só `https://` e o domínio, sem barra no fim. O resto para o build: um endereço errado iria parar no Google. */
export function lerEndereco(valor: string | undefined): string | undefined {
	if (!valor) return undefined;
	const url = URL.parse(valor);
	if (!url?.hostname.includes(".") || url.href !== `https://${url.hostname}/`) {
		throw new Error(
			`SITE_URL inválida: use só https e o domínio, como https://exemplo.com.br (veio "${valor}").`,
		);
	}
	return url.origin;
}
