import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { lerEndereco } from "./src/integracoes/endereco";
import { modoRelease } from "./src/integracoes/release";

// As fontes saem dos pacotes do Fontsource instalados em node_modules, nunca de CDN (decisão 3).
// `remote: false` impede o provider de buscar qualquer arquivo na internet.
const fontsource = fontProviders.npm({ remote: false });

// O endereço final só existe na publicação (docs/PUBLICACAO.md). Sem ele, o site sai como nas branches: sem endereço
// canônico, prévia do link, dados estruturados nem mapa do site.
const site = lerEndereco(process.env.SITE_URL);

// Site estático. Com SITE_RELEASE=1, o build falha enquanto houver pendência (docs/COMPLIANCE.md §6).
export default defineConfig({
	output: "static",
	...(site ? { site } : {}),
	integrations: [modoRelease()],
	// O site não tem bloco de código. Ligado, o realce do Astro avisa em todo build que não combina com a CSP.
	markdown: { syntaxHighlight: false },
	// Vai num <meta> em cada página, com o hash de todo script e estilo embutido (docs/ARCHITECTURE.md §5).
	security: {
		csp: {
			directives: ["default-src 'self'", "base-uri 'none'", "object-src 'none'", "form-action 'none'"],
		},
	},
	fonts: [
		{
			provider: fontsource,
			name: "Fraunces",
			cssVariable: "--font-fraunces",
			weights: [500],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["Georgia", "serif"],
			options: { package: "@fontsource/fraunces" },
		},
		{
			provider: fontsource,
			name: "Inter",
			cssVariable: "--font-inter",
			weights: [400, 500],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["system-ui", "Segoe UI", "sans-serif"],
			options: { package: "@fontsource/inter" },
		},
	],
	vite: {
		plugins: [tailwindcss()],
	},
});
