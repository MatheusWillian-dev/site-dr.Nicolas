// Build para teste, fora de dist/: `node tests/compliance/construir.ts <pasta> <aberto|fechado>`.
// Aberto é o site como vai sair depois da decisão 21. O `indexavel` só muda dentro deste build, nunca no código.
import { build } from "astro";

const [pasta, estado] = process.argv.slice(2);
if (!pasta) throw new Error("diga a pasta do build");

await build({
	outDir: pasta,
	logLevel: "error",
	vite: {
		plugins: [
			{
				name: "estado-para-teste",
				enforce: "pre",
				transform: (codigo, arquivo) =>
					arquivo.endsWith("/src/data/profissional.ts")
						? codigo.replace(/indexavel = (?:true|false)/, `indexavel = ${estado === "aberto"}`)
						: undefined,
			},
		],
	},
});
