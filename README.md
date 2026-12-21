# Site do Dr. Nicolas Camacho

Site de página única do Dr. Nicolas Camacho, cirurgião-dentista, CRO-SP 155813. Feito com Astro 7, TypeScript estrito e Tailwind v4, saída estática.

O site está em construção e sai com `noindex` até haver aprovação escrita do Dr. e do CRO.

## Comandos

| Comando          | O que faz                                                                                                                                                 |
| ---------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm ci`         | Instala as dependências nas versões fixadas                                                                                                               |
| `npm run dev`    | Abre o site em modo de desenvolvimento                                                                                                                    |
| `npm run verify` | Lint (Biome), tipos (`astro check`), testes unitários, build, conformidade CFO/CRO do HTML e testes no navegador (Playwright + axe em 360, 768 e 1280 px) |

Antes do primeiro `npm run verify`, instale o navegador dos testes: `npx playwright install chromium`.

## Documentos

Decisões e links para o plano e o design: [`docs/`](docs/README.md).
