import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";
import { modoRelease } from "./src/integracoes/release";

// As fontes saem dos pacotes do Fontsource instalados em node_modules, nunca de CDN (decisão 3).
// `remote: false` impede o provider de buscar qualquer arquivo na internet.
const fontsource = fontProviders.npm({ remote: false });

// Site estático. O endereço final (`site`) entra na fase 8, junto com o domínio.
// Com SITE_RELEASE=1, o build falha enquanto houver pendência (docs/COMPLIANCE.md §6).
export default defineConfig({
	output: "static",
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
