// Serve uma pasta de build como a Cloudflare serviria, sem rede: https, um endereço só, barra final nas pastas, página
// 404 e os cabeçalhos de public/_headers. As regras de caminho são as de "auto-trailing-slash" e "404-page", da
// documentação do Workers Static Assets.
import { existsSync, readFileSync } from "node:fs";
import { extname, join } from "node:path";
import { cabecalhosDe, type Regra } from "../cabecalhos.ts";
import type { Buscar } from "./regras.ts";

const TIPOS: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".png": "image/png",
	".txt": "text/plain; charset=utf-8",
	".xml": "application/xml",
};

export function servir(pasta: string, site: string, regras: Regra[]): Buscar {
	return async (endereco) => {
		const { origin, pathname } = new URL(endereco);
		if (origin !== site)
			return new Response(null, { status: 301, headers: { location: `${site}${pathname}` } });
		if (!pathname.endsWith("/") && existsSync(join(pasta, pathname, "index.html"))) {
			return new Response(null, { status: 307, headers: { location: `${pathname}/` } });
		}
		const pedido = join(pasta, pathname.endsWith("/") ? `${pathname}index.html` : pathname);
		const existe = existsSync(pedido);
		const arquivo = existe ? pedido : join(pasta, "404.html");
		return new Response(readFileSync(arquivo), {
			status: existe ? 200 : 404,
			headers: {
				"content-encoding": "br",
				"content-type": TIPOS[extname(arquivo)] ?? "application/octet-stream",
				...cabecalhosDe(regras, pathname),
			},
		});
	};
}
