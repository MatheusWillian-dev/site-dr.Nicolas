// Confere o site no ar: `npm run test:publicacao -- https://endereço`. Só lê páginas públicas. Sai com erro se algo
// falhar. O que ele confere: regras.ts, ao lado. Quando rodar: docs/PUBLICACAO.md.
import { setTimeout as esperar } from "node:timers/promises";
import { indexavel } from "../../src/data/profissional.ts";
import { lerEndereco } from "../../src/integracoes/endereco.ts";
import { lerCabecalhosDoSite } from "../cabecalhos.ts";
import { type Buscar, conferir } from "./regras.ts";

const TENTATIVAS = 3;
/** A Cloudflare pode barrar robô sem identificação ou com uma fora do padrão (Browser Integrity Check). */
const IDENTIFICACAO = "Mozilla/5.0 (compatible; conferir-publicacao/1.0)";

/** Uma queda de rede no computador de quem confere não é falha do site: tenta de novo antes de acusar. */
const buscar: Buscar = async (url) => {
	for (let tentativa = 1; ; tentativa++) {
		try {
			return await fetch(url, {
				redirect: "manual",
				signal: AbortSignal.timeout(15_000),
				headers: { "User-Agent": IDENTIFICACAO },
			});
		} catch (erro) {
			if (tentativa === TENTATIVAS) throw erro;
			await esperar(2_000 * tentativa);
		}
	}
};

const site = lerEndereco(process.argv[2]);
if (!site) throw new Error("Diga o endereço: npm run test:publicacao -- https://exemplo.com.br");
const resultados = await conferir(site, buscar, { regras: lerCabecalhosDoSite(), indexavel });
for (const { nome, problema } of resultados) {
	console.log(problema ? `FALHA  ${nome}: ${problema}` : `ok     ${nome}`);
}
const falhas = resultados.filter(({ problema }) => problema).length;
console.log(falhas ? `\n${falhas} de ${resultados.length} verificações falharam.` : "\nTudo certo.");
process.exitCode = falhas ? 1 : 0;
