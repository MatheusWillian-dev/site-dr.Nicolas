// A conta que aprova ou reprova uma medição (tests/desempenho/medir.ts).
import { describe, expect, it } from "vitest";
import { mediana, reprovadas } from "../desempenho/avaliar";

describe("mediana", () => {
	it("é o valor do meio, em qualquer ordem, e não a média", () => {
		expect(mediana([99, 40, 98])).toBe(98);
	});
});

describe("reprovadas", () => {
	it("deixa passar o que está no limite", () => {
		expect(
			reprovadas([
				{ nome: "Desempenho", valor: 85, piso: 85 },
				{ nome: "LCP", valor: 2500, teto: 2500 },
			]),
		).toEqual([]);
	});

	it("reprova nota abaixo do piso, tempo acima do teto e medida que falhou", () => {
		const ruins = [
			{ nome: "Desempenho", valor: 84, piso: 85 },
			{ nome: "LCP", valor: 2501, teto: 2500 },
			{ nome: "SEO", valor: Number.NaN, piso: 95 },
			{ nome: "INP", valor: Number.NaN, teto: 200 },
		];
		expect(reprovadas(ruins)).toEqual(ruins);
	});
});
