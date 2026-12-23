// O que o site no ar precisa cumprir (docs/PUBLICACAO.md). Quem busca as páginas vem de fora: `conferir.ts` usa a
// internet, e os testes servem um site de mentira.
import { createHash } from "node:crypto";
import { cabecalhosDe, type Regra } from "../cabecalhos.ts";

/** Busca um endereço sem seguir desvios. */
export type Buscar = (url: string) => Promise<Response>;
export type Esperado = { regras: Regra[]; indexavel: boolean };
export type Resultado = { nome: string; problema?: string };
/** Devolve o problema, ou texto vazio se está tudo certo. Um erro também é problema. */
type Teste = () => Promise<string>;

const PAGINAS = ["/", "/privacidade/"];
const ENDERECO_ERRADO = "/endereco-que-nao-existe/";

/** Só os problemas de verdade, numa linha. */
const juntar = (problemas: string[]) => problemas.filter(Boolean).join("; ");

/** Scripts que não são do site: de outro endereço, ou embutidos sem o hash na CSP. A Cloudflare pode pôr os dela. */
function scriptsDeFora(html: string): string[] {
	const politica = /<meta http-equiv="content-security-policy" content="([^"]*)"/i.exec(html)?.[1] ?? "";
	return [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)].flatMap(
		([, atributos = "", codigo = ""]) => {
			if (atributos.includes("application/ld+json")) return [];
			const endereco = /\bsrc\s*=\s*["']?([^"'\s>]+)/i.exec(atributos)?.[1];
			if (endereco) return endereco.startsWith("/_astro/") ? [] : [endereco];
			const hash = createHash("sha256").update(codigo).digest("base64");
			return politica.includes(`sha256-${hash}`) ? [] : [`embutido: ${codigo.trim().slice(0, 40)}`];
		},
	);
}

function cabecalhosErrados({ headers }: Response, esperados: Record<string, string>): string {
	const errados = Object.entries(esperados).filter(([nome, valor]) => headers.get(nome) !== valor);
	return juntar(errados.map(([nome]) => `${nome}: ${headers.get(nome) ?? "falta"}`));
}

export async function conferir(site: string, buscar: Buscar, esperado: Esperado): Promise<Resultado[]> {
	const { regras, indexavel } = esperado;
	const { host } = new URL(site);

	const pagina =
		(caminho: string): Teste =>
		async () => {
			const existe = caminho !== ENDERECO_ERRADO;
			const resposta = await buscar(`${site}${caminho}`);
			const html = await resposta.text();
			const canonico = /<link rel="canonical" href="([^"]*)"/.exec(html)?.[1];
			const fechado =
				/<meta name="robots" content="[^"]*noindex/.test(html) ||
				(resposta.headers.get("x-robots-tag") ?? "").includes("noindex");
			return juntar([
				resposta.status === (existe ? 200 : 404) ? "" : `respondeu ${resposta.status}`,
				canonico === (existe ? `${site}${caminho}` : undefined)
					? ""
					: `endereço canônico: ${canonico ?? "falta"}`,
				fechado === !indexavel ? "" : fechado ? "saiu com noindex" : "saiu sem noindex",
				cabecalhosErrados(resposta, cabecalhosDe(regras, caminho)),
				resposta.headers.has("set-cookie") ? "grava cookie" : "",
				// Com ele, o navegador do visitante manda relatórios de erro para outro domínio da Cloudflare.
				resposta.headers.has("nel") ? "manda relatórios de erro para outro domínio (nel)" : "",
				resposta.headers.has("content-encoding") ? "" : "sem compressão",
				...scriptsDeFora(html).map((script) => `script de fora (${script})`),
			]);
		};

	const desvio =
		(de: string, para: string): Teste =>
		async () => {
			const { status, headers } = await buscar(de);
			const destino = headers.get("location");
			const chega = destino !== null && new URL(destino, de).href === para;
			return status >= 300 && status < 400 && chega
				? ""
				: `respondeu ${status}, destino ${destino ?? "nenhum"}`;
		};

	const arquivoComHash: Teste = async () => {
		const html = await (await buscar(`${site}/`)).text();
		const caminho = /"(\/_astro\/[^"]+)"/.exec(html)?.[1];
		if (!caminho) return "a página inicial não usa nenhum arquivo de /_astro/";
		const resposta = await buscar(`${site}${caminho}`);
		return resposta.status === 200
			? cabecalhosErrados(resposta, cabecalhosDe(regras, caminho))
			: `${caminho} respondeu ${resposta.status}`;
	};

	const imagemDaPrevia: Teste = async () => {
		const html = await (await buscar(`${site}/`)).text();
		const imagem = /<meta property="og:image" content="([^"]*)"/.exec(html)?.[1];
		if (!imagem?.startsWith(`${site}/`)) return `endereço: ${imagem ?? "falta"}`;
		const { status, headers } = await buscar(imagem);
		return status === 200 && headers.get("content-type") === "image/png" ? "" : `respondeu ${status}`;
	};

	const robotsEMapa: Teste = async () => {
		const [robots, mapa] = await Promise.all([buscar(`${site}/robots.txt`), buscar(`${site}/sitemap.xml`)]);
		const certo = `User-agent: *\nAllow: /\n${indexavel ? `\nSitemap: ${site}/sitemap.xml\n` : ""}`;
		return juntar([
			(await robots.text()) === certo ? "" : "robots.txt diferente do que o site gera",
			mapa.status === (indexavel ? 200 : 404) ? "" : `sitemap.xml respondeu ${mapa.status}`,
		]);
	};

	const outroHost = host.startsWith("www.") ? host.slice(4) : `www.${host}`;
	const testes: [string, Teste][] = [
		...[...PAGINAS, ENDERECO_ERRADO].map((caminho): [string, Teste] => [
			`página ${caminho}`,
			pagina(caminho),
		]),
		["arquivos com hash ficam guardados no navegador", arquivoComHash],
		["imagem da prévia do link", imagemDaPrevia],
		["robots.txt e mapa do site", robotsEMapa],
		["http vira https", desvio(`http://${host}/`, `${site}/`)],
		[`${outroHost} leva ao endereço certo`, desvio(`https://${outroHost}/`, `${site}/`)],
		["/privacidade ganha a barra final", desvio(`${site}/privacidade`, `${site}/privacidade/`)],
	];
	// Todos ao mesmo tempo: com o site fora do ar, cada um espera e tenta de novo.
	return Promise.all(
		testes.map(async ([nome, teste]) => {
			const problema = await teste().catch((erro: Error) => {
				const causa = erro.cause instanceof Error ? erro.cause.message : erro.message;
				return `sem resposta (${causa})`;
			});
			return problema ? { nome, problema } : { nome };
		}),
	);
}
