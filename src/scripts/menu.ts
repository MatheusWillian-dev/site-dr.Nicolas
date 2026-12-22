// Menu em folha (src/components/Cabecalho.astro). O HTML já abre e fecha o <dialog> sem JavaScript.
// Este script só faz o que o HTML não faz:
// 1. fecha o menu quando um link dele é tocado, para a página rolar até a seção;
// 2. em navegadores sem `command`/`commandfor` ou sem `closedby`, faz o mesmo papel desses atributos.

const menu = document.querySelector<HTMLDialogElement>("dialog#menu");

if (menu) {
	const temCommand = "command" in HTMLButtonElement.prototype;
	const temClosedBy = "closedBy" in HTMLDialogElement.prototype;

	menu.addEventListener("click", (evento) => {
		if (evento.target instanceof Element && evento.target.closest("a")) {
			menu.close();
			return;
		}
		// Toque no fundo escurecido, fora da folha.
		if (!temClosedBy && evento.target === menu) {
			const caixa = menu.getBoundingClientRect();
			const fora =
				evento.clientX < caixa.left ||
				evento.clientX > caixa.right ||
				evento.clientY < caixa.top ||
				evento.clientY > caixa.bottom;
			if (fora) menu.close();
		}
	});

	if (!temCommand) {
		for (const botao of document.querySelectorAll<HTMLButtonElement>('button[commandfor="menu"]')) {
			botao.addEventListener("click", () => {
				const comando = botao.getAttribute("command");
				if (comando === "show-modal" && !menu.open) menu.showModal();
				if (comando === "close") menu.close();
			});
		}
	}
}
