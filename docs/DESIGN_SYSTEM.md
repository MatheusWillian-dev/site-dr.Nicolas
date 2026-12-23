# Design system

Fonte única de cores, fontes, formas e movimento do site. Vem da folha "Cores e fontes" e do guia de animações do design aprovado (Claude Design, link em `docs/README.md`), com as decisões 3, 11 e 12 de `docs/DECISOES.md`.

Os tokens estão no código desde a fase 3, em `src/styles/global.css` (`@theme`); a paleta também está em `src/styles/cores.ts`, e um teste mantém os dois iguais. O movimento está no código desde a fase 4, também em `src/styles/global.css`. Quem aprova o que fica fora daqui: `AGENTS.md`.

## 1. Cores

| Token (Tailwind v4, `@theme`) | Nome          | HEX       | Proporção             | Uso                                                  | Regra fixa             |
| ----------------------------- | ------------- | --------- | --------------------- | ---------------------------------------------------- | ---------------------- |
| `--color-base`                | Marfim        | `#F6F3EE` | 60%                   | Fundos e cards                                       | —                      |
| `--color-secundaria`          | Azul-petróleo | `#0E4A55` | 30%                   | Topo, hero, faixas, rodapé, títulos em seções claras | —                      |
| `--color-destaque`            | Champanhe     | `#B8945A` | 10% (com o bronze)    | Botão do WhatsApp, ícones, filetes                   | Só sobre azul-petróleo |
| `--color-destaque-escuro`     | Bronze        | `#88672D` | 10% (com o champanhe) | Botão do WhatsApp em seções claras                   | Só sobre marfim        |
| `--color-texto`               | Texto         | `#14262B` | —                     | Todo texto sobre marfim                              | —                      |
| `--color-texto-claro`         | Texto claro   | `#D9E4E3` | —                     | Texto secundário sobre azul-petróleo                 | —                      |
| `--color-branco`              | Branco        | `#FFFFFF` | —                     | Só o texto do botão bronze                           | —                      |

Bordas e divisórias usam o token `--color-borda`: azul-petróleo com transparência, `rgba(14, 74, 85, 0.16)`.

O prefixo `--color-` é o que faz o Tailwind v4 gerar as classes (`bg-base`, `text-secundaria`). A paleta padrão do Tailwind foi tirada (`--color-*: initial`): só estas cores geram classes. Fora de `src/styles/`, nenhuma cor é escrita em HEX, e um teste confere isso. A cor do navegador (`theme-color`) e o favicon usam o azul-petróleo; o favicon é gerado por `src/pages/favicon.svg.ts` a partir da paleta.

O desenho do favicon é o da decisão 22.

## 2. Contraste

Calculado pela fórmula da WCAG 2.1.

| Par                                      | Contraste | Uso permitido                                |
| ---------------------------------------- | --------- | -------------------------------------------- |
| Texto `#14262B` sobre marfim             | 14,1:1    | Qualquer texto                               |
| Azul-petróleo sobre marfim               | 8,9:1     | Qualquer texto                               |
| Marfim sobre azul-petróleo               | 8,9:1     | Qualquer texto                               |
| Texto claro sobre azul-petróleo          | 7,6:1     | Qualquer texto                               |
| Texto escuro sobre botão champanhe       | 5,5:1     | Qualquer texto                               |
| Branco sobre botão bronze                | 5,2:1     | Qualquer texto                               |
| Bronze como texto sobre marfim           | 4,7:1     | Qualquer texto                               |
| Champanhe como texto sobre azul-petróleo | 3,5:1     | **Só texto grande (24 px ou mais) e ícones** |
| Champanhe sobre marfim                   | 2,6:1     | **Proibido**                                 |
| Bronze sobre azul-petróleo               | 1,9:1     | **Proibido**                                 |

No código, as classes `fundo-escuro` e `fundo-claro` trocam a cor do foco (`--cor-foco`).

Os dois pares proibidos são barrados por teste (`tests/e2e/visual.spec.ts`) em texto, fundo, borda e SVG. O foco visível segue a mesma regra: champanhe sobre azul-petróleo, bronze sobre marfim.

Um link no meio de um texto é sublinhado (`underline underline-offset-4`). A cor sozinha não o separa do texto em volta (WCAG 1.4.1).

## 3. Tipografia

| Fonte    | Pesos              | Onde                                                                   | Tamanhos (360 px → desktop)                                                             | Reserva                         |
| -------- | ------------------ | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------------------- |
| Fraunces | Só 500             | H1, H2, nome do Dr. no topo e no rodapé, números de destaque, citações | H1 36 → 56 px, entrelinha 1,1. H2 28 → 40 px, entrelinha 1,2                            | Georgia, serif                  |
| Inter    | 400 e 500, sem 700 | Todo o resto: H3, texto, botões, menus                                 | H3 20 → 24 px. Texto 16 → 18 px, entrelinha 1,5. Botão 16 px. Legenda 14 px (mínimo 13) | system-ui, Segoe UI, sans-serif |

- As fontes vêm do Fontsource e são servidas pelo próprio site, nunca pelo CDN do Google (decisão 3). Como: `docs/ARCHITECTURE.md` §1.
- Classes: `font-titulo` (Fraunces) e `font-sans` (Inter, o padrão). Tamanhos: `text-h1`, `text-h2`, `text-h3`, `text-corpo`, `text-botao` e `text-legenda`. H1, H2 e H3 já saem com fonte, peso e tamanho certos sem classe.
- Só os pesos usados, subconjunto latino, `font-display: swap`, com reserva de tamanho ajustada para não mexer o layout.
- Só a fonte do H1 (Fraunces) é pré-carregada.
- Os tamanhos crescem de forma fluida com `clamp()` entre 360 px e 1280 px.

## 4. Forma e espaço

- Botões: altura mínima de 48 px, cantos de 10 px (`rounded-botao`).
- Cards: cantos de 18 a 28 px, conforme a folha do design.
- Cartão de tratamento aberto: ocupa a linha inteira, e o conteúdo se divide em colunas de 20rem ou mais (uma em 360 px, duas em 768 px, três em 1280 px). Os cartões das outras linhas crescem até a ponta, sem buraco e sem mudar de ordem.
- Sombras mínimas. A separação vem da cor de fundo e das bordas.
- Alvos de toque: 44 × 44 px ou mais.
- Espaçamento: a escala padrão do Tailwind (passos de 4 px). Conteúdo limitado a 72rem a partir de 1280 px (`max-w-conteudo`).

## 5. Pontos de quebra

Tudo é desenhado e aprovado primeiro em 360 × 800 px.

| Nome | Largura          | Para quê                                                                           |
| ---- | ---------------- | ---------------------------------------------------------------------------------- |
| Base | 360 px em diante | Uma coluna, botões com largura total, barra fixa de contato                        |
| `sm` | 640 px (40rem)   | Botões do hero lado a lado                                                         |
| `md` | 768 px (48rem)   | Grades de 2 colunas nos cartões                                                    |
| `lg` | 1024 px (64rem)  | Menu completo no topo; Sobre em 2 colunas; a barra fixa some                       |
| `xl` | 1280 px (80rem)  | Conteúdo de 72rem centralizado; cartões em 4 colunas; tipografia no tamanho máximo |

## 6. Movimento

### 6.1 Regras gerais

- CSS primeiro, sem Framer Motion (decisão 11). three.js só para o efeito da decisão 5, que ainda não foi definido.
- Só `transform` e `opacity`. Nunca animar `width`, `height`, `top` ou `margin`.
- Resposta ao toque entre 120 e 300 ms. Folhas (menu) até 420 ms. Animações de entrada podem durar mais, só com os tempos da tabela 6.2; a mais longa é a contagem dos anos, 1,6 s.
- Curva padrão `--ease-premium`: `cubic-bezier(0.22, 1, 0.36, 1)`. Folhas usam `cubic-bezier(0.32, 0.72, 0, 1)`.
- O movimento responde ao visitante. Só o hero se anima sozinho, uma vez por visita.
- Sem JavaScript, com "reduzir movimento" e no botão do WhatsApp, valem os contratos de `docs/ARCHITECTURE.md` §3.
- Evitar: parallax, rolagem que tira o controle do dedo, contadores de "pacientes atendidos", comparação com controle deslizante, loops que pedem atenção.

### 6.2 Animações previstas

| Animação                                          | Onde                                            | Gatilho                           | Duração                                                                                                    | Como                                                                                                                         |
| ------------------------------------------------- | ----------------------------------------------- | --------------------------------- | ---------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------- |
| Abertura do hero, de baixo para cima (decisão 12) | Hero                                            | Carregamento, uma vez             | Tempos e ordem da decisão 12. Cada bloco sobe 24 px com fade. Contrato do botão: `docs/ARCHITECTURE.md` §3 | CSS                                                                                                                          |
| Arco do selo                                      | Hero                                            | Junto com a subida do selo        | Dentro da abertura                                                                                         | `stroke-dashoffset` em CSS. Só a linha em arco em volta da foto, sem dentes                                                  |
| Revelação ao rolar                                | Títulos e fotos, nunca textos longos nem botões | Entrada na tela                   | Cerca de 0,6 s                                                                                             | `animation-timeline: view()` ou IntersectionObserver                                                                         |
| Linha da jornada                                  | Primeira consulta                               | Entrada na tela                   | Cerca de 1 s                                                                                               | CSS; vertical no celular                                                                                                     |
| Contagem dos anos                                 | Faixa do hero                                   | Entrada na tela                   | 1,6 s. Não faz parte da abertura nem do prazo de 0,9 s da decisão 12                                       | JS leve. Só se o Dr. confirmar o número; o CRO nunca é animado                                                               |
| Resposta ao toque                                 | Todos os botões                                 | `:active`                         | 120 ms, `scale(0.97)`                                                                                      | CSS                                                                                                                          |
| Hover dos cartões                                 | Tratamentos                                     | Hover ou foco                     | 200 ms                                                                                                     | CSS; no celular vale a resposta ao toque                                                                                     |
| Rolagem dos links internos (decisão 27)           | Toda a página                                   | Toque num link do menu ou do hero | A do navegador                                                                                             | `scroll-behavior: smooth` em CSS                                                                                             |
| Menu em folha                                     | Header, no celular                              | Toque no botão                    | 420 ms na entrada, 240 ms na saída                                                                         | `<dialog>` + CSS                                                                                                             |
| Acordeão                                          | Dúvidas e Tratamentos                           | Toque                             | 240 ms                                                                                                     | `<details>`: a seta gira e o conteúdo aparece com opacidade e 4 px de subida. A altura abre de uma vez, pela regra 6.1       |
| Carrossel com encaixe                             | Tratamentos, só no celular                      | Arrasto                           | Segue o dedo                                                                                               | `scroll-snap`, sem rolagem automática                                                                                        |
| Barra de progresso do carrossel                   | Tratamentos, só no celular                      | Arrasto                           | Segue a rolagem                                                                                            | `scroll-timeline` no carrossel. Decorativa, escondida do leitor de tela. Sem suporte ou com "reduzir movimento", não aparece |
| Barra fixa de contato                             | Toda a página, no celular                       | Depois do hero                    | Segue a rolagem enquanto os botões do hero saem da tela                                                    | CSS `view-timeline` nos botões do hero; sem suporte, ela só aparece                                                          |

Na fase 5 (22/12/2026) entraram o acordeão, o carrossel, a barra de progresso e o hover dos cartões. A revelação ao rolar e a linha da jornada animada ficaram de fora: a linha aparece parada.

No celular, a foto do selo tem 144 px. Com menos de 740 px de altura visível, tem 112 px (decisão 25).
