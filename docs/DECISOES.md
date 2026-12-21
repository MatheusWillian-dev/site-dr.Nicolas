# Decisões em vigor

Situação em 14/12/2026. Todas foram tomadas pelo dono do projeto. Onde outro documento disser outra coisa, vale esta lista.
Fontes: o documento do plano (seção "Decisões tomadas em 14/12/2026") e o arquivo `ESTADO-DO-PLANEJAMENTO.md`, que guarda o histórico de cada decisão.

| #   | Assunto                       | Decisão                                                                                                                                                                                                         |
| --- | ----------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Dente 3D e repositório antigo | O dente 3D saiu do projeto, porque pesa demais. O site recomeça neste repositório, do zero. Nada é copiado do antigo                                                                                            |
| 2   | Documentos                    | Ficam dentro do git, em `docs/`                                                                                                                                                                                 |
| 3   | Identidade visual             | Paleta nova (marfim, azul-petróleo, champanhe, bronze); Fraunces e Inter servidas pelo Fontsource, nunca pelo CDN do Google                                                                                     |
| 4   | Nome no site                  | "Dr. Nicolas Camacho". O rodapé traz o nome civil completo, igual ao registro no CRO-SP                                                                                                                         |
| 5   | JavaScript                    | TypeScript simples, sem React. three.js só para efeitos visíveis no celular, carregado depois que a página aparece e só na seção do efeito; efeito simples usa CSS 3D                                           |
| 6   | Mapa do site                  | Página única no lançamento                                                                                                                                                                                      |
| 7   | Regras para IA                | `AGENTS.md` como base comum (o dono usa Claude Code e vai usar ChatGPT e Gemini), mais `CLAUDE.md`, `.claude/settings.json` e um subagente de conformidade. Entram na fase 2                                    |
| 8   | Lighthouse                    | Piso de 85 em desempenho no celular (alvo 90+), 90 no desktop e 95 nas outras categorias; o piso bloqueia a entrega. O three.js entra na medição                                                                |
| 9   | Fonte oficial                 | Uma única fonte para cada regra                                                                                                                                                                                 |
| 10  | Publicação                    | CI em todo push; deploy só da `main`, depois do CI verde                                                                                                                                                        |
| 11  | Animações                     | CSS primeiro, sem Framer Motion. Exceção: o three.js da decisão 5                                                                                                                                               |
| 12  | Tela de carregamento          | Não existe. A abertura é a subida do hero, de baixo para cima: selo do Dr. com o arco, depois o título, depois o texto e os botões. 0,7 s por bloco, 80 ms entre eles, fim antes de 0,9 s. O botão nunca espera |
| 13  | Título do hero                | "Um plano para o seu sorriso, feito com você." `PENDENTE — validação Dr. Nicolas`                                                                                                                               |
| 14  | Stack                         | Astro 7, TypeScript estrito, Tailwind v4                                                                                                                                                                        |
| 15  | Cookies                       | O site não grava cookies não necessários e não tem banner. O banner só volta se entrar Google Analytics ou outro terceiro                                                                                       |
| 16  | Aprovações                    | O dono aprova a parte técnica e a publicação. O Dr. Nicolas aprova o conteúdo clínico e a identificação. O que ele não viu fica marcado `PENDENTE — validação Dr. Nicolas` e não é publicado                    |

## Regras fixas de conformidade

- Único contato: o WhatsApp do Dr. Nada de `tel:` nem `mailto:`.
- Toda página traz o nome completo, a expressão "cirurgião-dentista" e o número do CRO.
- Sem preço, desconto, "gratuito", promessa de resultado, superlativo, "especialista" sem registro no CRO-SP, nem antes e depois sem TCLE e consulta ao CRO.
- O site sai com `noindex` até haver aprovação escrita do Dr. e do CRO.
