// Mapa do site (/sitemap.xml). O nome entre colchetes deixa o arquivo não existir: ver `rotaSeAberto`.
import type { APIRoute, GetStaticPaths } from "astro";
import { paginas, rotaSeAberto } from "../seo/paginas";

export const getStaticPaths: GetStaticPaths = () => rotaSeAberto({ mapa: "sitemap" });

export const GET: APIRoute = ({ site }) => {
	const enderecos = Object.values(paginas).map(
		(caminho) => `\t<url><loc>${new URL(caminho, site).href}</loc></url>`,
	);
	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${enderecos.join("\n")}
</urlset>
`,
	);
};
