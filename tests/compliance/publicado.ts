// Faz o build como ele sai na publicação: com endereço, fechado ou aberto aos buscadores. Vai para uma pasta
// temporária, porque dist/ continua sendo o site de hoje, sem endereço.
import { execFile } from "node:child_process";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { promisify } from "node:util";

export const SITE = "https://example.com";

export async function construir({ aberto }: { aberto: boolean }): Promise<string> {
	const pasta = mkdtempSync(join(tmpdir(), "site-publicado-"));
	// Num processo à parte: o Vitest muda o NODE_ENV, e o modo release falha de propósito.
	await promisify(execFile)(
		process.execPath,
		["tests/compliance/construir.ts", pasta, aberto ? "aberto" : "fechado"],
		{ env: { ...process.env, NODE_ENV: "production", SITE_RELEASE: "", SITE_URL: SITE } },
	);
	return pasta;
}
