// Cartões de tratamento (src/components/Tratamentos.astro). Sem JavaScript, o carrossel rola com o dedo e encaixa, e
// os cartões abrem e fecham. Este script só corrige o que o navegador não resolve sozinho:
// - no celular, um pedaço do cartão na beira da tela já conta como visível, e o navegador não rola até ele. O foco do
//   teclado e o cartão recém-aberto ficariam quase todos de fora;
// - o cartão que abre ou fecha muda de altura e, na grade, de linha. O botão tocado sairia do lugar, até para fora da
//   tela.

const lista = document.querySelector<HTMLElement>(".carrossel");

if (lista) {
	/** Onde o botão estava na tela no momento do toque, antes de o cartão abrir ou fechar. */
	let topoDoBotao: number | undefined;

	const mostrarCartao = (alvo: Element) => {
		const cartao = alvo.closest<HTMLElement>(".carrossel > li");
		const primeiro = lista.firstElementChild;
		if (cartao && primeiro instanceof HTMLElement) {
			lista.scrollTo({ left: cartao.offsetLeft - primeiro.offsetLeft });
		}
	};

	lista.addEventListener("focusin", ({ target }) => {
		// Só o foco do teclado. Num toque, rolar antes de o dedo soltar tiraria o cartão de baixo dele.
		if (target instanceof Element && target.matches(":focus-visible")) mostrarCartao(target);
	});

	// O clique, também o do teclado, chega antes de o cartão mudar.
	lista.addEventListener("click", ({ target }) => {
		const botao = target instanceof Element ? target.closest("summary") : null;
		topoDoBotao = botao?.getBoundingClientRect().top;
	});

	// `toggle` não sobe até a lista: só a fase de captura o alcança.
	lista.addEventListener(
		"toggle",
		({ target }) => {
			if (!(target instanceof HTMLDetailsElement)) return;
			const botao = target.querySelector("summary");
			if (botao && topoDoBotao !== undefined) {
				scrollBy({ top: botao.getBoundingClientRect().top - topoDoBotao, behavior: "instant" });
				topoDoBotao = undefined;
			}
			mostrarCartao(target);
		},
		true,
	);
}
