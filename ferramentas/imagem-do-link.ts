// Gera public/imagem-do-link.png, a imagem da prévia do link (WhatsApp, por exemplo), com o Chromium dos testes.
// Uso: `npm run build` e depois `npm run imagem-do-link`. Cores, fontes, monograma e dados vêm do próprio site.
// Olhe o resultado antes do commit.
import { readFileSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";
import { profissional } from "../src/data/profissional.ts";
import { cores } from "../src/styles/cores.ts";

const fonte = (arquivo: string) =>
	`url(data:font/woff2;base64,${readFileSync(`node_modules/@fontsource/${arquivo}`, "base64")}) format("woff2")`;
/** O N do favicon (decisão 22). */
const monograma = /<path[^>]*\/>/.exec(readFileSync("dist/favicon.svg", "utf8"))?.[0];
if (!monograma) throw new Error("dist/favicon.svg mudou de formato");

// O WhatsApp recorta o quadrado do meio na prévia pequena: tudo cabe em 630 px de largura.
const html = `<!doctype html>
<style>
	@font-face { font-family: Fraunces; src: ${fonte("fraunces/files/fraunces-latin-500-normal.woff2")}; }
	@font-face { font-family: Inter; src: ${fonte("inter/files/inter-latin-400-normal.woff2")}; }
	* { margin: 0; }
	body { width: 1200px; height: 630px; display: grid; place-content: center; justify-items: center;
		text-align: center; background: ${cores.secundaria}; color: ${cores.base}; }
	svg { width: 190px; height: 190px; margin-bottom: 12px; }
	h1 { font: 500 58px/1.1 Fraunces; letter-spacing: -0.01em; }
	hr { width: 72px; height: 3px; border: 0; margin: 28px 0 24px; background: ${cores.destaque}; }
	p { font: 400 34px/1.45 Inter; color: ${cores.textoClaro}; }
</style>
<svg viewBox="0 0 32 32">${monograma}</svg>
<h1>${profissional.nome}</h1>
<hr>
<p>${profissional.profissao}<br>${profissional.cro}</p>`;

const navegador = await chromium.launch();
const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
await pagina.setContent(html);
await pagina.evaluate(() => document.fonts.ready);
writeFileSync("public/imagem-do-link.png", await pagina.screenshot());
await navegador.close();
