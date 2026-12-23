// Páginas com endereço próprio, para o endereço canônico, o mapa do site e o llms.txt. A 404 fica de fora: ela responde
// por qualquer endereço errado. Um teste confere que nenhuma página de dist/ foi esquecida.
import { indexavel } from "../data/profissional";

export const paginas = { inicio: "/", privacidade: "/privacidade/" } as const;

/** Com endereço e aberto aos buscadores (decisão 21). Só então existem o mapa e o llms.txt, que chamam robôs. */
export function siteAberto(site: string | URL | undefined): boolean {
	return Boolean(site) && indexavel;
}

/** `getStaticPaths` de um arquivo que só existe com o site aberto: sem rota, o Astro não gera o arquivo. */
export function rotaSeAberto(params: Record<string, string>) {
	return siteAberto(import.meta.env.SITE) ? [{ params }] : [];
}
