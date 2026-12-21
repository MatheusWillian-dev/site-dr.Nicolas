// Detector dos pares de cor proibidos de docs/DESIGN_SYSTEM.md §2.
// Roda dentro do navegador (page.evaluate): não pode usar nada de fora da própria função.

export type ParProibido = {
	nome: string;
	/** Cor usada no elemento, em `rgb(r, g, b)`: texto, fundo, borda, preenchimento ou traço. */
	usada: string;
	/** Fundo sobre o qual ela não pode aparecer, em `rgb(r, g, b)`. */
	fundo: string;
};

export function hexParaRgb(hex: string): string {
	const valor = Number.parseInt(hex.replace("#", ""), 16);
	return `rgb(${(valor >> 16) & 255}, ${(valor >> 8) & 255}, ${valor & 255})`;
}

export function acharParesProibidos(pares: ParProibido[]): string[] {
	const normalizar = (cor: string) => cor.replace(/\s+/g, "");
	const opaca = (cor: string) => cor !== "transparent" && !/^rgba\(.*,0(\.0+)?\)$/.test(normalizar(cor));

	function fundoEfetivo(elemento: Element | null): string {
		for (let atual = elemento; atual; atual = atual.parentElement) {
			const fundo = getComputedStyle(atual).backgroundColor;
			if (opaca(fundo)) return normalizar(fundo);
		}
		return "rgb(255,255,255)";
	}

	function descrever(elemento: Element): string {
		const classe = elemento.getAttribute("class");
		return `<${elemento.tagName.toLowerCase()}${classe ? ` class="${classe}"` : ""}>`;
	}

	const violacoes: string[] = [];
	for (const elemento of Array.from(document.querySelectorAll("body, body *"))) {
		const estilo = getComputedStyle(elemento);
		if (estilo.display === "none" || estilo.visibility === "hidden") continue;

		const usos: { cor: string; fundo: string; como: string }[] = [];
		const fundoProprio = fundoEfetivo(elemento);
		const temTexto = Array.from(elemento.childNodes).some(
			(no) => no.nodeType === Node.TEXT_NODE && (no.textContent ?? "").trim() !== "",
		);
		if (temTexto) usos.push({ cor: estilo.color, fundo: fundoProprio, como: "texto" });
		if (opaca(estilo.backgroundColor)) {
			usos.push({ cor: estilo.backgroundColor, fundo: fundoEfetivo(elemento.parentElement), como: "fundo" });
		}
		if (Number.parseFloat(estilo.borderTopWidth) > 0 && estilo.borderTopStyle !== "none") {
			usos.push({ cor: estilo.borderTopColor, fundo: fundoProprio, como: "borda" });
		}
		if (elemento instanceof SVGElement) {
			if (estilo.fill.startsWith("rgb"))
				usos.push({ cor: estilo.fill, fundo: fundoProprio, como: "preenchimento" });
			if (estilo.stroke.startsWith("rgb"))
				usos.push({ cor: estilo.stroke, fundo: fundoProprio, como: "traço" });
		}

		for (const uso of usos) {
			for (const par of pares) {
				if (normalizar(uso.cor) === normalizar(par.usada) && uso.fundo === normalizar(par.fundo)) {
					violacoes.push(`${par.nome} (${uso.como}) em ${descrever(elemento)}`);
				}
			}
		}
	}
	return violacoes;
}
