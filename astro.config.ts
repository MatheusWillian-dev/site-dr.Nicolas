import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

// Site estático. O endereço final (`site`) entra na fase 8, junto com o domínio.
export default defineConfig({
	output: "static",
	vite: {
		plugins: [tailwindcss()],
	},
});
