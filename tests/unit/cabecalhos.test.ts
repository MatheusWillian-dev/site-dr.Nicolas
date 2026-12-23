// Cabeçalhos e robots.txt (fase 6): regras em docs/ARCHITECTURE.md §5 e §6.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { indexavel } from "../../src/data/profissional";
import { cabecalhosDe, lerCabecalhos, lerCabecalhosDoSite } from "../cabecalhos";

describe("leitura do formato _headers", () => {
	it("soma as regras que combinam com o caminho e ignora comentário", () => {
		const regras = lerCabecalhos("# nota\n/*\n  X-Um: a\n\n/_astro/*\n  X-Dois: b: c\n");
		expect(cabecalhosDe(regras, "/")).toEqual({ "x-um": "a" });
		expect(cabecalhosDe(regras, "/_astro/x.css")).toEqual({ "x-um": "a", "x-dois": "b: c" });
	});

	it.each(["  X-Um: a", "/*\n  X-Um a", "/*\n  X-Um:"])(
		"recusa linha que a Cloudflare ignoraria: %j",
		(texto) => {
			expect(() => lerCabecalhos(texto)).toThrow(/inválida/);
		},
	);
});

describe("public/_headers", () => {
	it("protege toda página", () => {
		const cabecalhos = cabecalhosDe(lerCabecalhosDoSite(), "/privacidade/");
		expect(cabecalhos).toMatchObject({
			"content-security-policy": "frame-ancestors 'none'",
			"x-frame-options": "DENY",
			"x-content-type-options": "nosniff",
			"referrer-policy": "no-referrer",
			"cross-origin-opener-policy": "same-origin",
		});
		const [, segundos] = /^max-age=(\d+)/.exec(cabecalhos["strict-transport-security"] ?? "") ?? [];
		expect(Number(segundos)).toBeGreaterThanOrEqual(365 * 24 * 60 * 60);
		for (const recurso of ["camera", "microphone", "geolocation", "payment"]) {
			expect(cabecalhos["permissions-policy"]).toContain(`${recurso}=()`);
		}
	});

	it("X-Robots-Tag acompanha `indexavel`: sai junto com o noindex das páginas (decisão 21)", () => {
		const cabecalhos = cabecalhosDe(lerCabecalhosDoSite(), "/");
		expect(cabecalhos["x-robots-tag"]).toBe(indexavel ? undefined : "noindex, nofollow");
	});

	it("só arquivo com hash no nome fica guardado para sempre no navegador", () => {
		const regras = lerCabecalhosDoSite();
		expect(cabecalhosDe(regras, "/_astro/Base.abc.css")["cache-control"]).toBe(
			"public, max-age=31536000, immutable",
		);
		expect(cabecalhosDe(regras, "/")["cache-control"]).toBeUndefined();
		expect(cabecalhosDe(regras, "/favicon.svg")["cache-control"]).toBeUndefined();
	});
});

describe("public/robots.txt", () => {
	it("não bloqueia nada: bloqueado, o robô não leria o noindex", () => {
		const robots = readFileSync("public/robots.txt", "utf8");
		expect(robots).toMatch(/^User-agent: \*$/m);
		expect(robots).not.toMatch(/^Disallow:\s*\S/m);
	});
});
