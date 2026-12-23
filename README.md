# Site do Dr. Nicolas Camacho

Site de página única do Dr. Nicolas Camacho, cirurgião-dentista. Feito com Astro, TypeScript estrito e Tailwind, saída estática (stack em `docs/ARCHITECTURE.md`).

O site está em construção e sai com `noindex` (decisão 21 de `docs/DECISOES.md`).

## Comandos

| Comando                                 | O que faz                                                                               |
| --------------------------------------- | --------------------------------------------------------------------------------------- |
| `npm ci`                                | Instala as dependências nas versões travadas                                            |
| `npx playwright install chromium`       | Instala o navegador dos testes, uma vez por máquina, antes do primeiro `npm run verify` |
| `npm run dev`                           | Abre o site em modo de desenvolvimento                                                  |
| `npm run verify`                        | Todas as verificações, na ordem de `docs/ARCHITECTURE.md` §7                            |
| `npm run test:desempenho`               | Mede desempenho contra os limites de `docs/ARCHITECTURE.md` §4. Rode depois do build    |
| `npm run test:publicacao -- <endereço>` | Confere o site no ar (`docs/PUBLICACAO.md` §6)                                          |
| `npm run imagem-do-link`                | Gera a imagem da prévia do link. Rode depois do build                                   |
| `npm run format`                        | Formata o código com o Biome                                                            |

## Documentos

- Para quem usa IA no projeto: [`AGENTS.md`](AGENTS.md) (o Claude Code lê o [`CLAUDE.md`](CLAUDE.md), que importa o `AGENTS.md`).
- Índice de todos os documentos, com a fonte de cada regra: [`docs/README.md`](docs/README.md).
- Fase atual e o que falta para publicar: [`docs/PENDENCIAS.md`](docs/PENDENCIAS.md).
