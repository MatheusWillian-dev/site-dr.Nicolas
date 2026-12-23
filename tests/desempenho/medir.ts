// Mede o build de dist/ e sai com erro se algo passar do limite: pisos da decisão 8 e tetos de docs/ARCHITECTURE.md §4.
// Rode depois do build, com o computador livre e sem outra prévia aberta: `npm run test:desempenho`.
// Com um endereço, mede o site no ar: `npm run test:desempenho -- https://exemplo.com.br`.
// Os relatórios do Lighthouse ficam em test-results/desempenho/, fora do git.
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { cpus } from "node:os";
import { extname, join } from "node:path";
import { gzipSync } from "node:zlib";
import { type Browser, chromium } from "@playwright/test";
import { preview } from "astro";
import lighthouse, { desktopConfig } from "lighthouse";
import { indexavel } from "../../src/data/profissional.ts";
import { lerEndereco } from "../../src/integracoes/endereco.ts";
import { type Medida, mediana, reprovadas } from "./avaliar.ts";

const PORTA_DO_CHROMIUM = 9333;
const RODADAS = 3;
const RODADAS_DE_USO = 5;
/**
 * Velocidade de um celular médio, no índice que o Lighthouse mede em cada computador (docs/throttling.md, no repositório
 * dele). O padrão, CPU 4 vezes mais lenta, supõe um computador de índice 1500 a 2000. A freada do uso segue o índice
 * medido na hora, para o número valer igual num notebook, em qualquer modo de energia, e no CI.
 */
const INDICE_DO_CELULAR = 1750 / 4;
const DIST = "dist";
const RELATORIOS = "test-results/desempenho";
const KB = 1024;

const PAGINAS = [
	{ nome: "inicial", caminho: "/" },
	{ nome: "privacidade", caminho: "/privacidade/" },
];
// O perfil do celular é o padrão do Lighthouse: 4G lento e CPU 4 vezes mais lenta.
const PERFIS = [
	{ nome: "celular", config: undefined, pisoDeDesempenho: 85 },
	{ nome: "desktop", config: desktopConfig, pisoDeDesempenho: 90 },
];
const OUTRAS_CATEGORIAS = [
	{ id: "accessibility", nome: "Acessibilidade" },
	{ id: "best-practices", nome: "Boas práticas" },
	{ id: "seo", nome: "SEO" },
];

async function rodarLighthouse(url: string, config: typeof desktopConfig | undefined, categorias: string[]) {
	const resultado = await lighthouse(
		url,
		{
			port: PORTA_DO_CHROMIUM,
			logLevel: "error",
			output: "html",
			onlyCategories: categorias,
			disableFullPageScreenshot: true,
			// O Playwright desliga o cache de voltar e avançar, que esta checagem mede.
			// Com o site fechado, o noindex derruba o SEO de propósito. Sem a segunda, a nota é a de um build indexável.
			skipAudits: ["bf-cache", ...(indexavel ? [] : ["is-crawlable"])],
		},
		config,
	);
	if (!resultado) throw new Error(`o Lighthouse não mediu ${url}`);
	return resultado;
}

/** O desempenho varia: 3 rodadas, vale a mediana. As outras categorias não variam: saem da primeira. */
async function medirPagina(
	url: string,
	perfil: (typeof PERFIS)[number],
	relatorio: string,
): Promise<{ medidas: Medida[]; indice: number }> {
	const primeira = await rodarLighthouse(url, perfil.config, [
		"performance",
		...OUTRAS_CATEGORIAS.map(({ id }) => id),
	]);
	writeFileSync(join(RELATORIOS, relatorio), String(primeira.report));
	const rodadas = [primeira.lhr];
	while (rodadas.length < RODADAS) {
		rodadas.push((await rodarLighthouse(url, perfil.config, ["performance"])).lhr);
	}
	const nota = (lhr: (typeof rodadas)[number], id: string) => {
		const pontos = lhr.categories[id]?.score;
		return typeof pontos === "number" ? Math.round(pontos * 100) : Number.NaN;
	};
	const tempo = (id: string) => mediana(rodadas.map((lhr) => lhr.audits[id]?.numericValue ?? Number.NaN));
	const medidas: Medida[] = [
		{
			nome: "Desempenho",
			valor: mediana(rodadas.map((lhr) => nota(lhr, "performance"))),
			piso: perfil.pisoDeDesempenho,
		},
		...OUTRAS_CATEGORIAS.map(({ id, nome }) => ({ nome, valor: nota(primeira.lhr, id), piso: 95 })),
		{ nome: "LCP (ms)", valor: Math.round(tempo("largest-contentful-paint")), teto: 2500 },
		{ nome: "CLS", valor: Number(tempo("cumulative-layout-shift").toFixed(3)), teto: 0.1 },
	];
	return { medidas, indice: mediana(rodadas.map((lhr) => lhr.environment.benchmarkIndex)) };
}

/** Uma visita no celular. Devolve o tempo de resposta de cada toque, sempre na mesma ordem, e os pulos do layout. */
async function usarPagina(navegador: Browser, url: string, freio: number) {
	const contexto = await navegador.newContext({
		viewport: { width: 360, height: 800 },
		isMobile: true,
		hasTouch: true,
	});
	const pagina = await contexto.newPage();
	const cdp = await contexto.newCDPSession(pagina);
	await cdp.send("Emulation.setCPUThrottlingRate", { rate: freio });
	await pagina.addInitScript(() => {
		const uso = { respostas: [] as { inicio: number; duracao: number }[], cls: 0 };
		Object.assign(window, { uso });
		new PerformanceObserver((lista) => {
			for (const evento of lista.getEntries() as (PerformanceEventTiming & { interactionId?: number })[]) {
				if (evento.interactionId) uso.respostas.push({ inicio: evento.startTime, duracao: evento.duration });
			}
		}).observe({ type: "event", durationThreshold: 16, buffered: true } as PerformanceObserverInit);
		new PerformanceObserver((lista) => {
			for (const pulo of lista.getEntries() as (PerformanceEntry & {
				hadRecentInput: boolean;
				value: number;
			})[]) {
				if (!pulo.hadRecentInput) uso.cls += pulo.value;
			}
		}).observe({ type: "layout-shift", buffered: true });
	});
	await pagina.goto(url);
	const cartao = pagina.locator("#tratamentos summary").first();
	const pergunta = pagina.locator("#duvidas summary").first();
	const inicios: number[] = [];
	for (const botao of [
		pagina.getByRole("button", { name: "Abrir menu" }),
		pagina.getByRole("button", { name: "Fechar" }),
		cartao,
		cartao,
		pergunta,
		pergunta,
	]) {
		await botao.scrollIntoViewIfNeeded();
		// Pausa de quem lê antes de tocar. Emendado no anterior, o toque esperaria a animação dele.
		await pagina.waitForTimeout(300);
		inicios.push(await pagina.evaluate(() => performance.now()));
		await botao.tap();
	}
	await pagina.waitForTimeout(500);
	const uso = await pagina.evaluate(
		() =>
			(window as unknown as { uso: { respostas: { inicio: number; duracao: number }[]; cls: number } }).uso,
	);
	await contexto.close();
	const toques = inicios.map((inicio, indice) => {
		const fim = inicios[indice + 1] ?? Number.POSITIVE_INFINITY;
		const doToque = uso.respostas.filter((resposta) => resposta.inicio >= inicio && resposta.inicio < fim);
		// Um toque mais rápido que 16 ms não gera medida.
		return Math.max(16, ...doToque.map(({ duracao }) => duracao));
	});
	if (uso.respostas.length === 0) throw new Error("nenhum toque medido");
	return { toques, cls: uso.cls };
}

/**
 * INP e CLS com a página em uso, que o Lighthouse não vê: menu, cartão e pergunta, abertos e fechados. A freada da CPU
 * dá picos ao acaso, sobretudo no Windows: vale a mediana de cada toque, e o INP é o pior deles.
 */
async function medirUso(navegador: Browser, url: string, indiceDaMaquina: number): Promise<Medida[]> {
	const freio = Math.max(1, indiceDaMaquina / INDICE_DO_CELULAR);
	const rodadas: Awaited<ReturnType<typeof usarPagina>>[] = [];
	while (rodadas.length < RODADAS_DE_USO) rodadas.push(await usarPagina(navegador, url, freio));
	const toques = (rodadas[0]?.toques ?? []).map((_, indice) =>
		mediana(rodadas.map((rodada) => rodada.toques[indice] ?? Number.NaN)),
	);
	console.log(`\ntoques (ms), CPU ${freio.toFixed(1)}x mais lenta: ${toques.join(", ")}`);
	return [
		{ nome: "INP (ms)", valor: Math.max(...toques), teto: 200 },
		{ nome: "CLS", valor: Number(mediana(rodadas.map(({ cls }) => cls)).toFixed(3)), teto: 0.1 },
	];
}

function arquivosDe(pasta: string): string[] {
	return readdirSync(pasta, { recursive: true, encoding: "utf8" }).map((nome) => join(pasta, nome));
}

function medirTamanhos(): Medida[] {
	const comprimido = (textos: string[]) =>
		Number((textos.reduce((soma, texto) => soma + gzipSync(texto).length, 0) / KB).toFixed(1));
	const html = readFileSync(join(DIST, "index.html"), "utf8");
	const doSite = (endereco: string) => readFileSync(join(DIST, endereco), "utf8");
	// Os dados estruturados também usam <script>, mas o navegador não os executa.
	const scripts = [...html.matchAll(/<script\b(?![^>]*ld\+json)([^>]*)>([\s\S]*?)<\/script>/g)].map(
		([, atributos, texto]) => {
			const endereco = /\bsrc="([^"]+)"/.exec(atributos ?? "")?.[1];
			return endereco ? doSite(endereco) : (texto ?? "");
		},
	);
	const folhas = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/g)].map(([tag]) =>
		doSite(/\bhref="([^"]+)"/.exec(tag)?.[1] ?? ""),
	);
	const embutidas = [...html.matchAll(/<style\b[^>]*>([\s\S]*?)<\/style>/g)].map(([, texto]) => texto ?? "");
	const imagens = arquivosDe(DIST).filter((caminho) =>
		/\.(avif|gif|jpe?g|png|svg|webp)$/.test(extname(caminho)),
	);
	return [
		{ nome: "JavaScript inicial, gzip (KB)", valor: comprimido(scripts), teto: 75 },
		{ nome: "CSS, gzip (KB)", valor: comprimido([...folhas, ...embutidas]), teto: 10 },
		{
			nome: "Maior imagem (KB)",
			valor: Number((Math.max(0, ...imagens.map((caminho) => statSync(caminho).size)) / KB).toFixed(1)),
			teto: 200,
		},
	];
}

const resumo: string[] = [];

function relatar(onde: string, medidas: Medida[]): string[] {
	const ruins = reprovadas(medidas);
	resumo.push(`${onde}: ${medidas.map(({ nome, valor }) => `${nome} ${valor}`).join("; ")}`);
	console.log(`\n${onde}`);
	for (const medida of medidas) {
		const limite = "piso" in medida ? `piso ${medida.piso}` : `teto ${medida.teto}`;
		console.log(
			`  ${ruins.includes(medida) ? "REPROVA" : "ok     "} ${medida.nome}: ${medida.valor} (${limite})`,
		);
	}
	return ruins.map(({ nome, valor }) => `${onde}: ${nome} = ${valor}`);
}

mkdirSync(RELATORIOS, { recursive: true });
const inicio = Date.now();
const noAr = lerEndereco(process.argv[2]);
const servidor = noAr
	? undefined
	: await preview({ logLevel: "error", server: { host: "127.0.0.1", port: 4322 } });
const base = noAr ?? `http://127.0.0.1:${servidor?.port}`;
const navegador = await chromium.launch({
	channel: "chromium",
	args: [`--remote-debugging-port=${PORTA_DO_CHROMIUM}`],
});
// Os tamanhos saem de dist/, que pode não ser o que está no ar.
const falhas = noAr ? [] : relatar("tamanhos, página inicial", medirTamanhos());
let indiceDaMaquina = Number.NaN;
try {
	for (const perfil of PERFIS) {
		for (const pagina of PAGINAS) {
			const { medidas, indice } = await medirPagina(
				`${base}${pagina.caminho}`,
				perfil,
				`${perfil.nome}-${pagina.nome}.html`,
			);
			indiceDaMaquina = indice;
			falhas.push(...relatar(`${perfil.nome}, página ${pagina.nome}`, medidas));
		}
	}
	const uso = await medirUso(navegador, `${base}/`, indiceDaMaquina);
	falhas.push(...relatar("celular, página inicial em uso", uso));
} finally {
	await navegador.close();
	await servidor?.stop();
}
const condicoes = `${new Date().toLocaleDateString("pt-BR")}, em ${Math.round((Date.now() - inicio) / 1000)} s: ${process.platform}, ${cpus().length} núcleos, índice de velocidade ${indiceDaMaquina}, Node ${process.version}, Chromium ${navegador.version()}, ${noAr ? `no ar em ${noAr}` : "prévia local sem compressão"}, mediana de ${RODADAS} rodadas (toques: ${RODADAS_DE_USO}).`;
console.log(`\n${condicoes}`);
// No GitHub, os números aparecem na página da execução, sem abrir o registro.
if (process.env.GITHUB_ACTIONS)
	console.log(`::notice title=Desempenho::${[...resumo, condicoes].join("%0A")}`);
if (falhas.length > 0) {
	console.error(`\nAbaixo do piso ou acima do teto:\n- ${falhas.join("\n- ")}`);
	process.exitCode = 1;
}
