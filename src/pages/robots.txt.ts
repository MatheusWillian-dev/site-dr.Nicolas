// robots.txt: não bloqueia nada. Com o site fechado, um bloqueio impediria o robô de ler o `noindex`
// (docs/ARCHITECTURE.md §6).
import type { APIRoute } from "astro";
import { siteAberto } from "../seo/paginas";

export const GET: APIRoute = ({ site }) => {
	const linhas = ["User-agent: *", "Allow: /"];
	if (siteAberto(site)) linhas.push("", `Sitemap: ${new URL("/sitemap.xml", site).href}`);
	return new Response(`${linhas.join("\n")}\n`);
};
