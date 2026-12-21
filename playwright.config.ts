import { defineConfig, devices } from "@playwright/test";

const PORTA = 4321;

// Testa o build de produção (`astro preview`), nos 3 tamanhos do plano: 360, 768 e 1280 px.
export default defineConfig({
	testDir: "tests/e2e",
	fullyParallel: true,
	forbidOnly: Boolean(process.env.CI),
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? "github" : "list",
	use: {
		baseURL: `http://127.0.0.1:${PORTA}`,
		locale: "pt-BR",
		trace: "retain-on-failure",
	},
	projects: [
		{ name: "celular-360", use: { ...devices["Desktop Chrome"], viewport: { width: 360, height: 800 } } },
		{ name: "tablet-768", use: { ...devices["Desktop Chrome"], viewport: { width: 768, height: 1024 } } },
		{ name: "desktop-1280", use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } } },
	],
	webServer: {
		command: `npm run preview -- --host 127.0.0.1 --port ${PORTA}`,
		url: `http://127.0.0.1:${PORTA}`,
		reuseExistingServer: !process.env.CI,
		timeout: 60_000,
	},
});
