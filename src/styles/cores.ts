// Paleta do site: docs/DESIGN_SYSTEM.md §1. Os mesmos valores estão no @theme de global.css;
// tests/unit/cores.test.ts confere que os dois batem. Fora de src/styles/, nenhuma cor é escrita em HEX.

export const cores = {
	/** Marfim: fundos e cards. */
	base: "#F6F3EE",
	/** Azul-petróleo: topo, hero, faixas, rodapé, títulos em seções claras, cor do navegador e favicon. */
	secundaria: "#0E4A55",
	/** Champanhe: só sobre azul-petróleo. */
	destaque: "#B8945A",
	/** Bronze: só sobre marfim. */
	destaqueEscuro: "#88672D",
	/** Todo texto sobre marfim. */
	texto: "#14262B",
	/** Texto secundário sobre azul-petróleo. */
	textoClaro: "#D9E4E3",
	/** Só o texto do botão bronze. */
	branco: "#FFFFFF",
} as const;
