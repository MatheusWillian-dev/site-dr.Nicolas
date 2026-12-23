// Links internos: a página desliza até a seção (decisão 27). Sem JavaScript, ela vai direto.
// O `scroll-behavior: smooth` não fica ligado o tempo todo porque animaria também o foco do teclado, que passaria um
// instante atrás da barra fixa, e a correção de altura dos cartões de tratamento.

const pagina = document.documentElement;
let desligar: number | undefined;

document.addEventListener("click", ({ target }) => {
	if (!(target instanceof Element) || !target.closest('a[href^="#"]')) return;
	pagina.classList.add("desliza");
	clearTimeout(desligar);
	// O navegador lê o estilo quando a rolagem começa, logo depois do clique. Tirar a classe não interrompe a rolagem.
	desligar = window.setTimeout(() => pagina.classList.remove("desliza"), 300);
});
